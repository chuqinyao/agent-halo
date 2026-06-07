import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { enable, disable, isEnabled } from "@tauri-apps/plugin-autostart";
import { register, unregisterAll } from "@tauri-apps/plugin-global-shortcut";
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from "@tauri-apps/plugin-notification";
import { openUrl } from "@tauri-apps/plugin-opener";
import type { ChatMessage } from "../types/agent";
import type { AppSettings } from "../types/settings";

let browserSettings: AppSettings | undefined;

export const native = {
  isDesktop: isTauri,
  async loadSettings(): Promise<AppSettings | null> {
    return isTauri() ? invoke("load_settings") : (browserSettings ?? null);
  },
  async saveSettings(settings: AppSettings): Promise<void> {
    if (isTauri()) await invoke("save_settings", { settings });
    else browserSettings = settings;
  },
  async setTrayLanguage(language: "en" | "zh-CN"): Promise<void> {
    if (isTauri()) await invoke("set_tray_language", { language });
  },
  async setSecret(profileId: string, value: string): Promise<void> {
    if (!isTauri()) return;
    await invoke("set_secret", { profileId, value });
  },
  async getSecret(profileId: string): Promise<string | null> {
    return isTauri() ? invoke("get_secret", { profileId }) : null;
  },
  async saveSession(title: string, messages: ChatMessage[]): Promise<void> {
    if (isTauri()) await invoke("save_session", { title, messages });
  },
  async loadSession(id: number): Promise<ChatMessage[]> {
    return isTauri() ? invoke("load_session", { id }) : [];
  },
  async listSessions(): Promise<Array<{ id: number; title: string; updatedAt: string }>> {
    return isTauri() ? invoke("list_sessions") : [];
  },
  async clearHistory(): Promise<void> {
    if (isTauri()) await invoke("clear_history");
  },
  async diagnostics(): Promise<Record<string, string>> {
    return isTauri()
      ? invoke("get_diagnostics")
      : { runtime: "Browser preview", credential_storage: "Desktop app only" };
  },
  async exportDiagnostics(): Promise<string> {
    return isTauri()
      ? invoke("export_diagnostics")
      : "Diagnostics export is available in the desktop app.";
  },
  async exportConfiguration(): Promise<string> {
    return isTauri()
      ? invoke("export_configuration")
      : JSON.stringify(browserSettings ?? {}, null, 2);
  },
  async importConfiguration(value: string): Promise<void> {
    if (isTauri()) await invoke("import_configuration", { value });
    else browserSettings = JSON.parse(value);
  },
  async positionTop(expanded: boolean): Promise<void> {
    if (isTauri()) await invoke("position_top_window", { expanded });
  },
  async registerShortcut(shortcut: string, callback: () => void): Promise<void> {
    if (!isTauri()) return;
    await unregisterAll();
    await register(shortcut, callback);
  },
  async setAutostart(value: boolean): Promise<void> {
    if (!isTauri()) return;
    if (value) await enable();
    else await disable();
  },
  async autostartEnabled(): Promise<boolean> {
    return isTauri() ? isEnabled() : false;
  },
  async notify(title: string, body: string): Promise<void> {
    if (!isTauri()) return;
    let allowed = await isPermissionGranted();
    if (!allowed) allowed = (await requestPermission()) === "granted";
    if (allowed) sendNotification({ title, body });
  },
  async log(level: "INFO" | "WARN" | "ERROR", message: string): Promise<void> {
    if (isTauri()) await invoke("append_log", { level, message });
  },
  async openReleases(): Promise<void> {
    const url = "https://github.com/agent-halo/agent-halo/releases";
    if (isTauri()) await openUrl(url);
    else window.open(url, "_blank", "noopener,noreferrer");
  },
  async quit(): Promise<void> {
    if (isTauri()) await invoke("quit_app");
  },
  async registerTrayHandlers(handlers: {
    newChat(): void;
    pause(): void;
    settings(): void;
    toggle(): void;
  }): Promise<() => void> {
    if (!isTauri()) return () => undefined;
    const unregister = await Promise.all([
      listen("tray:new-chat", handlers.newChat),
      listen("tray:pause", handlers.pause),
      listen("tray:settings", handlers.settings),
      listen("tray:autostart", async () => native.setAutostart(!(await native.autostartEnabled()))),
      listen("tray:check-update", () => native.openReleases()),
      listen("shortcut:toggle", handlers.toggle),
    ]);
    return () => unregister.forEach((dispose) => dispose());
  },
};
