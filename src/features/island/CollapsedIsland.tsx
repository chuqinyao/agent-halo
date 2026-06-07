import { Square, WandSparkles } from "lucide-react";
import { StatusIndicator } from "../../components/StatusIndicator";
import { statusText } from "../../i18n";
import { useAppStore } from "../../stores/appStore";

export function CollapsedIsland() {
  const { status, controller, setExpanded, stop, settings } = useAppStore();
  return (
    <button
      className="island collapsed"
      onClick={() => setExpanded(true)}
      aria-label={settings.language === "zh-CN" ? "展开 AgentHalo" : "Expand AgentHalo"}
    >
      <span className="agent-mark">
        <WandSparkles size={15} />
      </span>
      <StatusIndicator status={status} />
      <span className="collapsed-copy">
        {status === "idle" ? "AgentHalo" : statusText(settings.language, status)}
      </span>
      {controller && (
        <span
          role="button"
          tabIndex={0}
          className="icon-button stop-mini"
          aria-label={settings.language === "zh-CN" ? "停止" : "Stop"}
          onClick={(event) => {
            event.stopPropagation();
            stop();
          }}
        >
          <Square size={12} fill="currentColor" />
        </span>
      )}
    </button>
  );
}
