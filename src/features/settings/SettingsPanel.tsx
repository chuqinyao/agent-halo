import { useState } from "react";
import { adapters } from "../../adapters";
import { t } from "../../i18n";
import { native } from "../../services/native";
import { useAppStore } from "../../stores/appStore";

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { settings, updateSettings, updateProfile, selectProfile } = useAppStore();
  const active = settings.profiles.find((profile) => profile.id === settings.activeProfileId)!;
  const [secret, setSecret] = useState("");
  const [testResult, setTestResult] = useState("");
  const [configuration, setConfiguration] = useState("");
  const copy = (key: Parameters<typeof t>[1]) => t(settings.language, key);
  const profileName = (adapterId: string, fallback: string) => {
    if (settings.language === "en") return fallback;
    if (adapterId === "mock") return "离线演示";
    if (adapterId === "hermes") return "本地 Hermes";
    if (adapterId === "openai-compatible") return "OpenAI 兼容服务";
    return "本地命令行框架";
  };
  const quit = () => {
    if (window.confirm(copy("quitConfirm"))) void native.quit();
  };
  const test = async () => {
    const adapter = adapters[active.adapterId];
    await adapter.connect({
      ...active,
      apiKey: secret || (await native.getSecret(active.id)) || undefined,
    });
    const result = await adapter.healthCheck();
    setTestResult(result.ok ? copy("connectionSuccess") : result.message);
    await adapter.disconnect();
  };
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="modal settings-panel"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header>
          <h2>{copy("settings")}</h2>
          <button className="text-button" onClick={onClose}>
            {copy("done")}
          </button>
        </header>
        <button className="quit-button full" onClick={quit}>
          {copy("quit")}
        </button>
        <label>
          {copy("agentProfile")}
          <select value={settings.activeProfileId} onChange={(e) => selectProfile(e.target.value)}>
            {settings.profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profileName(profile.adapterId, profile.name)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {copy("language")}
          <select
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value as "en" | "zh-CN" })}
          >
            <option value="en">English</option>
            <option value="zh-CN">简体中文</option>
          </select>
        </label>
        <label>
          {copy("theme")}
          <select
            value={settings.theme}
            onChange={(e) =>
              updateSettings({ theme: e.target.value as "system" | "light" | "dark" })
            }
          >
            <option value="system">{copy("systemTheme")}</option>
            <option value="dark">{copy("darkTheme")}</option>
            <option value="light">{copy("lightTheme")}</option>
          </select>
        </label>
        <label>
          {copy("display")}
          <select
            value={settings.displayMode}
            onChange={(e) =>
              updateSettings({ displayMode: e.target.value as "follow-cursor" | "fixed" })
            }
          >
            <option value="follow-cursor">{copy("followDisplay")}</option>
            <option value="fixed">{copy("fixedDisplay")}</option>
          </select>
        </label>
        <label>
          {copy("globalShortcut")}
          <input
            value={settings.shortcut}
            onChange={(e) => updateSettings({ shortcut: e.target.value })}
          />
        </label>
        <label className="switch-row">
          <span>{copy("launchAtStartup")}</span>
          <input
            type="checkbox"
            checked={settings.launchAtStartup}
            onChange={(e) => updateSettings({ launchAtStartup: e.target.checked })}
          />
        </label>
        {active.adapterId !== "mock" && (
          <fieldset>
            <legend>{copy("connection")}</legend>
            <label>
              {copy("baseUrl")}
              <input
                value={active.baseUrl}
                onChange={(e) => updateProfile(active.id, { baseUrl: e.target.value })}
              />
            </label>
            {active.adapterId === "hermes" &&
              !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(active.baseUrl) && (
                <p className="security-warning">{copy("hermesWarning")}</p>
              )}
            <label>
              {copy("model")}
              <input
                value={active.model}
                onChange={(e) => updateProfile(active.id, { model: e.target.value })}
              />
            </label>
            <label>
              {copy("apiMode")}
              <select
                value={active.apiMode}
                onChange={(e) =>
                  updateProfile(active.id, {
                    apiMode: e.target.value as "chat-completions" | "responses",
                  })
                }
              >
                <option value="chat-completions">Chat Completions</option>
                <option value="responses">Responses API</option>
              </select>
            </label>
            <label>
              {copy("apiKey")}
              <input
                type="password"
                value={secret}
                placeholder={copy("credentialPlaceholder")}
                onChange={(e) => setSecret(e.target.value)}
              />
            </label>
            <div className="button-row">
              <button
                className="secondary"
                onClick={() => secret && native.setSecret(active.id, secret)}
              >
                {copy("saveCredential")}
              </button>
              <button className="primary" onClick={test}>
                {copy("testConnection")}
              </button>
            </div>
            {testResult && <p className="test-result">{testResult}</p>}
          </fieldset>
        )}
        <button className="danger-link" onClick={() => native.clearHistory()}>
          {copy("clearHistory")}
        </button>
        <fieldset>
          <legend>{copy("configTransfer")}</legend>
          <div className="button-row">
            <button
              className="secondary"
              onClick={() => native.exportConfiguration().then(setConfiguration)}
            >
              {copy("previewExport")}
            </button>
            <button
              className="secondary"
              onClick={() =>
                native
                  .importConfiguration(configuration)
                  .then(() => setTestResult(copy("imported")))
              }
              disabled={!configuration.trim()}
            >
              {copy("importPreview")}
            </button>
          </div>
          {configuration && (
            <textarea
              className="config-transfer"
              value={configuration}
              onChange={(event) => setConfiguration(event.target.value)}
              rows={7}
              aria-label={copy("configurationJson")}
            />
          )}
        </fieldset>
        <button className="secondary full" onClick={() => native.openReleases()}>
          {copy("checkUpdates")}
        </button>
      </section>
    </div>
  );
}
