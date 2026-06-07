import type {
  AgentAdapter,
  AgentConnectionConfig,
  AgentEvent,
  AgentRequest,
  HealthCheckResult,
} from "../../types/agent";

export interface LocalCliDefinition {
  executable: string;
  args: string[];
  enabled: boolean;
}

export class LocalCliAdapter implements AgentAdapter {
  id = "local-cli";
  name = "Local CLI (framework)";
  capabilities = {
    streaming: true,
    tools: true,
    approvals: false,
    images: false,
    files: false,
    cancellation: true,
    modelListing: false,
  };
  async connect(_config: AgentConnectionConfig) {}
  async disconnect() {}
  async healthCheck(): Promise<HealthCheckResult> {
    return {
      ok: false,
      message:
        "Local CLI adapters are disabled until an explicit executable profile is configured.",
    };
  }
  async *sendMessage(_request: AgentRequest, _signal: AbortSignal): AsyncIterable<AgentEvent> {
    yield {
      type: "error",
      error: {
        kind: "ConfigurationError",
        title: "CLI adapter disabled",
        message: "No reviewed CLI adapter definition is enabled.",
        suggestion: "Create an adapter with a fixed executable and argument array.",
        retryable: false,
      },
    };
  }
}
