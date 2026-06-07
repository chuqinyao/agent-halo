export type Language = "zh-CN" | "en";
export type Theme = "system" | "dark" | "light";
export type DisplayMode = "follow-cursor" | "fixed";

export interface AdapterProfile {
  id: string;
  adapterId: "mock" | "openai-compatible" | "hermes" | "local-cli";
  name: string;
  baseUrl: string;
  model: string;
  apiMode: "chat-completions" | "responses";
  customHeaders: Record<string, string>;
  timeoutMs: number;
  hasCredential?: boolean;
}

export interface AppSettings {
  language: Language;
  theme: Theme;
  reducedMotion: boolean;
  shortcut: string;
  displayMode: DisplayMode;
  fixedMonitor?: string;
  launchAtStartup: boolean;
  onboardingComplete: boolean;
  closeNoticeDismissed: boolean;
  activeProfileId: string;
  profiles: AdapterProfile[];
}

export const defaultSettings: AppSettings = {
  language: navigator.language.toLowerCase().startsWith("zh") ? "zh-CN" : "en",
  theme: "system",
  reducedMotion: false,
  shortcut: "CommandOrControl+Shift+H",
  displayMode: "follow-cursor",
  launchAtStartup: false,
  onboardingComplete: false,
  closeNoticeDismissed: false,
  activeProfileId: "mock-default",
  profiles: [
    {
      id: "mock-default",
      adapterId: "mock",
      name: "Offline Demo",
      baseUrl: "",
      model: "mock-agent",
      apiMode: "chat-completions",
      customHeaders: {},
      timeoutMs: 30_000,
    },
    {
      id: "hermes-local",
      adapterId: "hermes",
      name: "Hermes Local",
      baseUrl: "http://127.0.0.1:8642/v1",
      model: "hermes-agent",
      apiMode: "chat-completions",
      customHeaders: {},
      timeoutMs: 120_000,
    },
    {
      id: "openai-default",
      adapterId: "openai-compatible",
      name: "OpenAI-Compatible",
      baseUrl: "https://api.openai.com/v1",
      model: "gpt-4.1-mini",
      apiMode: "responses",
      customHeaders: {},
      timeoutMs: 120_000,
    },
  ],
};
