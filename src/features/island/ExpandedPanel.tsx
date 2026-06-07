import {
  ChevronUp,
  History,
  Power,
  Plus,
  Search,
  Send,
  Settings,
  Square,
  Stethoscope,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { StatusIndicator } from "../../components/StatusIndicator";
import { localizedError, statusText, t } from "../../i18n";
import { native } from "../../services/native";
import { useAppStore } from "../../stores/appStore";
import { ApprovalCard } from "../approvals/ApprovalCard";
import { ChatMessages } from "../chat/ChatMessages";
import { ToolTimeline } from "../chat/ToolTimeline";
import { DiagnosticsPanel } from "../diagnostics/DiagnosticsPanel";
import { FileDropZone } from "../files/FileDropZone";
import { HistoryPanel } from "../history/HistoryPanel";
import { SettingsPanel } from "../settings/SettingsPanel";

export function ExpandedPanel() {
  const state = useAppStore();
  const [modal, setModal] = useState<"settings" | "diagnostics" | "history" | null>(null);
  const [search, setSearch] = useState("");
  const active = state.settings.profiles.find(
    (profile) => profile.id === state.settings.activeProfileId,
  )!;
  const copy = (key: Parameters<typeof t>[1]) => t(state.settings.language, key);
  const activeName =
    state.settings.language === "en"
      ? active.name
      : active.adapterId === "mock"
        ? "离线演示"
        : active.adapterId === "hermes"
          ? "本地 Hermes"
          : active.adapterId === "openai-compatible"
            ? "OpenAI 兼容服务"
            : "本地命令行框架";
  const error = state.error ? localizedError(state.settings.language, state.error) : undefined;
  const quit = () => {
    if (window.confirm(copy("quitConfirm"))) void native.quit();
  };
  const visibleMessages = useMemo(
    () =>
      state.messages.filter((message) =>
        message.content.toLowerCase().includes(search.toLowerCase()),
      ),
    [search, state.messages],
  );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void state.send();
  };
  useEffect(() => {
    const openSettings = () => setModal("settings");
    window.addEventListener("agenthalo:settings", openSettings);
    return () => window.removeEventListener("agenthalo:settings", openSettings);
  }, []);
  return (
    <main className="island expanded">
      <header className="panel-header" data-tauri-drag-region>
        <div className="agent-title">
          <StatusIndicator status={state.status} />
          <span>
            <strong>{activeName}</strong>
            <small>{statusText(state.settings.language, state.status)}</small>
          </span>
        </div>
        <div className="header-actions">
          <button className="icon-button" onClick={state.newChat} aria-label={copy("newChat")}>
            <Plus size={16} />
          </button>
          <button
            className="icon-button"
            onClick={() => setModal("diagnostics")}
            aria-label={copy("diagnostics")}
          >
            <Stethoscope size={16} />
          </button>
          <button
            className="icon-button"
            onClick={() => setModal("settings")}
            aria-label={copy("settings")}
          >
            <Settings size={16} />
          </button>
          <button className="icon-button quit-icon" onClick={quit} aria-label={copy("quit")}>
            <Power size={16} />
          </button>
          <button
            className="icon-button"
            onClick={() => state.setExpanded(false)}
            aria-label={copy("minimize")}
          >
            <ChevronUp size={17} />
          </button>
        </div>
      </header>
      <div className="search-row">
        <Search size={14} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={copy("search")}
        />
        <button
          className="bare-button"
          onClick={() => setModal("history")}
          aria-label={copy("history")}
        >
          <History size={14} />
        </button>
      </div>
      <section className="conversation">
        {!state.messages.length && (
          <div className="empty-state">
            <h2>{copy("welcome")}</h2>
            <p>{copy("demoHint")}</p>
          </div>
        )}
        {search ? (
          visibleMessages.map((message) => (
            <p className="search-result" key={message.id}>
              {message.content}
            </p>
          ))
        ) : (
          <ChatMessages />
        )}
        {state.approvals.map((approval) => (
          <ApprovalCard key={approval.id} approval={approval} />
        ))}
        {error && (
          <article className="error-card">
            <strong>{error.title}</strong>
            <p>{error.message}</p>
            <small>{error.suggestion}</small>
            {error.retryable && (
              <button className="secondary" onClick={() => state.retry()}>
                {copy("retry")}
              </button>
            )}
          </article>
        )}
        <ToolTimeline />
      </section>
      <FileDropZone />
      <form className="composer" onSubmit={submit}>
        <textarea
          value={state.input}
          onChange={(e) => state.setInput(e.target.value)}
          placeholder={copy("placeholder")}
          rows={2}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void state.send();
            }
          }}
        />
        {state.controller ? (
          <button type="button" className="stop-button" onClick={state.stop}>
            <Square size={14} fill="currentColor" />
            {copy("stop")}
          </button>
        ) : (
          <button type="submit" className="send-button" disabled={!state.input.trim()}>
            <Send size={15} />
            {copy("send")}
          </button>
        )}
      </form>
      {modal === "settings" && <SettingsPanel onClose={() => setModal(null)} />}
      {modal === "diagnostics" && <DiagnosticsPanel onClose={() => setModal(null)} />}
      {modal === "history" && <HistoryPanel onClose={() => setModal(null)} />}
    </main>
  );
}
