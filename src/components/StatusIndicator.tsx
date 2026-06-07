import type { AgentStatus } from "../types/agent";

export function StatusIndicator({ status }: { status: AgentStatus }) {
  return (
    <span className={`status-indicator status-${status}`} aria-label={status}>
      <span />
    </span>
  );
}
