import { create } from "zustand";
import { adapters } from "../adapters";
import { native } from "../services/native";
import type {
  AgentEvent,
  AgentStatus,
  ApprovalRequest,
  ChatMessage,
  FileAttachment,
  NormalizedAgentError,
  ToolActivity,
} from "../types/agent";
import { defaultSettings, type AdapterProfile, type AppSettings } from "../types/settings";

interface AppState {
  expanded: boolean;
  hydrated: boolean;
  settings: AppSettings;
  status: AgentStatus;
  statusMessage: string;
  messages: ChatMessage[];
  tools: ToolActivity[];
  approvals: ApprovalRequest[];
  attachments: FileAttachment[];
  error?: NormalizedAgentError;
  input: string;
  controller?: AbortController;
  lastPrompt?: string;
  setExpanded(value: boolean): void;
  setInput(value: string): void;
  hydrate(): Promise<void>;
  updateSettings(patch: Partial<AppSettings>): Promise<void>;
  updateProfile(profileId: string, patch: Partial<AdapterProfile>): Promise<void>;
  selectProfile(profileId: string): Promise<void>;
  send(prompt?: string): Promise<void>;
  stop(): void;
  retry(): Promise<void>;
  newChat(): void;
  addFiles(files: FileAttachment[]): void;
  removeFile(id: string): void;
  respondApproval(id: string, approved: boolean): Promise<void>;
  clearError(): void;
}

function updatedTool(tools: ToolActivity[], tool: ToolActivity) {
  const index = tools.findIndex((item) => item.id === tool.id);
  return index < 0 ? [...tools, tool] : tools.map((item) => (item.id === tool.id ? tool : item));
}

export const useAppStore = create<AppState>((set, get) => ({
  expanded: true,
  hydrated: false,
  settings: defaultSettings,
  status: "idle",
  statusMessage: "",
  messages: [],
  tools: [],
  approvals: [],
  attachments: [],
  input: "",
  setExpanded: (expanded) => {
    set({ expanded });
    void native.positionTop(expanded);
  },
  setInput: (input) => set({ input }),
  hydrate: async () => {
    const saved = await native.loadSettings().catch(() => null);
    const settings = saved ? { ...defaultSettings, ...saved } : defaultSettings;
    set({ settings, hydrated: true });
    await native.setTrayLanguage(settings.language).catch(() => undefined);
    if (saved && settings.shortcut !== defaultSettings.shortcut) {
      await native
        .registerShortcut(settings.shortcut, () => get().setExpanded(!get().expanded))
        .catch(() => undefined);
    }
  },
  updateSettings: async (patch) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    await native.saveSettings(settings);
    if (patch.language) await native.setTrayLanguage(settings.language);
    if (patch.shortcut) {
      await native.registerShortcut(settings.shortcut, () => get().setExpanded(!get().expanded));
    }
    if (patch.launchAtStartup !== undefined) await native.setAutostart(patch.launchAtStartup);
  },
  updateProfile: async (profileId, patch) => {
    const profiles = get().settings.profiles.map((profile) =>
      profile.id === profileId ? { ...profile, ...patch } : profile,
    );
    await get().updateSettings({ profiles });
  },
  selectProfile: async (activeProfileId) => {
    await get().updateSettings({ activeProfileId });
    set({ status: "idle", error: undefined });
  },
  send: async (providedPrompt) => {
    const state = get();
    const prompt = (providedPrompt ?? state.input).trim();
    if (!prompt || state.controller) return;
    const profile = state.settings.profiles.find(
      (item) => item.id === state.settings.activeProfileId,
    );
    if (!profile) return;
    const adapter = adapters[profile.adapterId];
    const unsupported =
      state.attachments.some((file) => file.kind === "image" && !adapter.capabilities.images) ||
      state.attachments.some((file) => file.kind !== "image" && !adapter.capabilities.files);
    if (unsupported) {
      set({
        error: {
          kind: "FileError",
          title: "Attachment not supported",
          message: `${adapter.name} cannot receive one or more selected files.`,
          suggestion: "Remove the files or choose a capable adapter.",
          retryable: false,
        },
        status: "error",
      });
      return;
    }
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: prompt,
      createdAt: new Date().toISOString(),
      status: "complete",
    };
    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
      status: "streaming",
    };
    const messages = [...state.messages, userMessage, assistantMessage];
    const controller = new AbortController();
    set({
      messages,
      input: "",
      attachments: [],
      controller,
      lastPrompt: prompt,
      error: undefined,
      status: "connecting",
      tools: [],
      approvals: [],
    });
    try {
      const apiKey = await native.getSecret(profile.id);
      await adapter.connect({ ...profile, apiKey: apiKey ?? undefined });
      const requestMessages = messages.filter((message) => message.id !== assistantMessage.id);
      for await (const event of adapter.sendMessage(
        { id: crypto.randomUUID(), messages: requestMessages, attachments: state.attachments },
        controller.signal,
      )) {
        applyEvent(event, assistantMessage.id, set, get);
      }
      const completeMessages = get().messages.map((message) =>
        message.id === assistantMessage.id ? { ...message, status: "complete" as const } : message,
      );
      set({ messages: completeMessages });
      await native.saveSession(prompt.slice(0, 80), completeMessages).catch(() => undefined);
    } finally {
      set({ controller: undefined });
      await adapter.disconnect();
    }
  },
  stop: () => {
    get().controller?.abort();
    set({ controller: undefined, status: "cancelled", statusMessage: "Stopped" });
  },
  retry: async () => {
    const prompt = get().lastPrompt;
    if (prompt) await get().send(prompt);
  },
  newChat: () =>
    set({
      messages: [],
      tools: [],
      approvals: [],
      attachments: [],
      error: undefined,
      status: "idle",
      statusMessage: "",
    }),
  addFiles: (files) => set({ attachments: [...get().attachments, ...files], error: undefined }),
  removeFile: (id) => set({ attachments: get().attachments.filter((file) => file.id !== id) }),
  respondApproval: async (id, approved) => {
    const state = get();
    const profile = state.settings.profiles.find(
      (item) => item.id === state.settings.activeProfileId,
    );
    if (!profile) return;
    const adapter = adapters[profile.adapterId];
    if (approved) await adapter.approveAction?.(id);
    else await adapter.rejectAction?.(id);
    set({
      approvals: state.approvals.filter((item) => item.id !== id),
      status: approved ? "tool_running" : "cancelled",
      statusMessage: approved ? "Approved" : "Rejected",
    });
  },
  clearError: () => set({ error: undefined, status: "idle" }),
}));

function applyEvent(
  event: AgentEvent,
  assistantId: string,
  set: (patch: Partial<AppState>) => void,
  get: () => AppState,
) {
  if (event.type === "status") set({ status: event.status, statusMessage: event.message ?? "" });
  if (event.type === "text_delta") {
    set({
      messages: get().messages.map((message) =>
        message.id === assistantId
          ? { ...message, content: message.content + event.content }
          : message,
      ),
      status: "streaming",
    });
  }
  if (["tool_started", "tool_updated", "tool_finished"].includes(event.type)) {
    const tool = (event as { tool: ToolActivity }).tool;
    set({
      tools: updatedTool(get().tools, tool),
      status: tool.status === "running" ? "tool_running" : "streaming",
    });
  }
  if (event.type === "approval_required") {
    set({ approvals: [...get().approvals, event.approval], status: "waiting_approval" });
  }
  if (event.type === "completed") {
    set({ status: "success", statusMessage: "Complete" });
    void native.notify("AgentHalo", "Your agent finished its task.");
  }
  if (event.type === "error") {
    set({ error: event.error, status: "error", statusMessage: event.error.title });
    void native.log("ERROR", JSON.stringify(event.error));
  }
}
