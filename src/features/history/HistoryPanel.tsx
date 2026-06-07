import { useEffect, useState } from "react";
import { t } from "../../i18n";
import { native } from "../../services/native";
import { useAppStore } from "../../stores/appStore";

interface SessionSummary {
  id: number;
  title: string;
  updatedAt: string;
}

export function HistoryPanel({ onClose }: { onClose: () => void }) {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const language = useAppStore((state) => state.settings.language);
  useEffect(() => void native.listSessions().then(setSessions), []);
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <h2>{t(language, "history")}</h2>
          <button className="text-button" onClick={onClose}>
            {t(language, "done")}
          </button>
        </header>
        <div className="history-list">
          {sessions.map((session) => (
            <button
              className="history-item"
              key={session.id}
              onClick={() =>
                native.loadSession(session.id).then((messages) => {
                  useAppStore.setState({ messages, status: "idle" });
                  onClose();
                })
              }
            >
              <strong>{session.title}</strong>
              <small>{session.updatedAt}</small>
            </button>
          ))}
          {!sessions.length && <p className="test-result">{t(language, "noHistory")}</p>}
        </div>
      </section>
    </div>
  );
}
