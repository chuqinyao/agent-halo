import { useEffect, useRef } from "react";
import { Bot, UserRound } from "lucide-react";
import { t } from "../../i18n";
import { useAppStore } from "../../stores/appStore";

export function ChatMessages() {
  const { messages, settings } = useAppStore();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [messages]);
  if (!messages.length) return null;
  return (
    <div className="messages" aria-live="polite">
      {messages.map((message) => (
        <article className={`message ${message.role}`} key={message.id}>
          <span className="message-avatar">
            {message.role === "user" ? <UserRound size={14} /> : <Bot size={14} />}
          </span>
          <p>
            {message.content || (
              <span className="typing">{t(settings.language, "thinkingMessage")}</span>
            )}
          </p>
        </article>
      ))}
      <div ref={end} />
    </div>
  );
}
