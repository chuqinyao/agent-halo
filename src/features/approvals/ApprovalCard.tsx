import { ShieldAlert } from "lucide-react";
import { t } from "../../i18n";
import { useAppStore } from "../../stores/appStore";
import type { ApprovalRequest } from "../../types/agent";

export function ApprovalCard({ approval }: { approval: ApprovalRequest }) {
  const { respondApproval: respond, settings } = useAppStore();
  const copy = (key: Parameters<typeof t>[1]) => t(settings.language, key);
  return (
    <article className="approval-card">
      <header>
        <ShieldAlert size={17} />
        <strong>{approval.operationType}</strong>
      </header>
      <p>{approval.summary}</p>
      <small>
        {approval.agentName} · {approval.impact}
      </small>
      {approval.details && (
        <details>
          <summary>{copy("viewDetails")}</summary>
          <p>{approval.details}</p>
        </details>
      )}
      {approval.canRespond && (
        <footer>
          <button className="secondary" onClick={() => respond(approval.id, false)}>
            {copy("reject")}
          </button>
          <button className="primary warning" onClick={() => respond(approval.id, true)}>
            {copy("allow")}
          </button>
        </footer>
      )}
    </article>
  );
}
