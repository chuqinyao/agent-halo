import type { AgentConnectionConfig, AgentEvent, HealthCheckResult } from "../../types/agent";
import type { SseEvent } from "../core/sse";
import { OpenAICompatibleAdapter } from "../openai-compatible/OpenAICompatibleAdapter";

export class HermesAdapter extends OpenAICompatibleAdapter {
  override id = "hermes";
  override name = "Hermes Agent";
  override capabilities = {
    streaming: true,
    tools: true,
    approvals: true,
    images: true,
    files: false,
    cancellation: true,
    modelListing: true,
  };

  override async connect(config: AgentConnectionConfig) {
    await super.connect({
      ...config,
      baseUrl: config.baseUrl || "http://127.0.0.1:8642/v1",
      model: config.model || "hermes-agent",
    });
  }
  protected override headers(): Record<string, string> {
    const headers = super.headers();
    if (this.config?.sessionId) headers["X-Hermes-Session-Id"] = this.config.sessionId;
    if (this.config?.sessionKey) headers["X-Hermes-Session-Key"] = this.config.sessionKey;
    return headers;
  }
  override async healthCheck(): Promise<HealthCheckResult> {
    const config = this.requireConfig();
    const root = config.baseUrl.replace(/\/v1$/, "");
    const started = performance.now();
    try {
      const response = await fetch(`${root}/health`, { headers: this.headers() });
      if (!response.ok) throw new Error(`Hermes health check failed (${response.status})`);
      return {
        ok: true,
        message: "Hermes API server is ready",
        latencyMs: Math.round(performance.now() - started),
      };
    } catch {
      return {
        ok: false,
        message: "Hermes is not reachable. Enable its API server and run `hermes gateway`.",
        latencyMs: Math.round(performance.now() - started),
      };
    }
  }
  protected override *translateEvent(event: SseEvent, responses: boolean): Iterable<AgentEvent> {
    if (event.event === "hermes.tool.progress") {
      try {
        const tool = this.toolFromData(JSON.parse(event.data));
        yield { type: tool.status === "running" ? "tool_started" : "tool_finished", tool };
      } catch {
        // Ignore malformed progress metadata without corrupting assistant text.
      }
      return;
    }
    yield* super.translateEvent(event, responses);
  }
}
