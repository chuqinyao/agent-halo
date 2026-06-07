import { Check, CircleDashed, Wrench } from "lucide-react";
import { t } from "../../i18n";
import { useAppStore } from "../../stores/appStore";

export function ToolTimeline() {
  const { tools, settings } = useAppStore();
  if (!tools.length) return null;
  return (
    <section className="timeline">
      <h3>
        <Wrench size={14} />
        {t(settings.language, "timeline")}
      </h3>
      {tools.map((tool) => (
        <div className="tool-row" key={tool.id}>
          {tool.status === "running" ? (
            <CircleDashed className="spin" size={14} />
          ) : (
            <Check size={14} />
          )}
          <span>
            <strong>{tool.name}</strong>
            <small>{tool.summary}</small>
          </span>
        </div>
      ))}
    </section>
  );
}
