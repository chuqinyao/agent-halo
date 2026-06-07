import type {
  AgentAdapter,
  AgentConnectionConfig,
  AgentEvent,
  AgentRequest,
  HealthCheckResult,
  ModelInfo,
  ToolActivity,
} from "../../types/agent";
import { normalizeError } from "../core/errors";
import { parseSse, type SseEvent } from "../core/sse";

export class OpenAICompatibleAdapter implements AgentAdapter {
  id = "openai-compatible";
  name = "OpenAI-Compatible";
  capabilities = {
    streaming: true,
    tools: false,
    approvals: false,
    images: true,
    files: false,
    cancellation: true,
    modelListing: true,
  };
  protected config?: AgentConnectionConfig;

  async connect(config: AgentConnectionConfig) {
    this.config = { ...config, baseUrl: config.baseUrl.replace(/\/+$/, "") };
  }
  async disconnect() {
    this.config = undefined;
  }
  protected headers(): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...this.config?.customHeaders,
    };
    if (this.config?.apiKey) headers.Authorization = `Bearer ${this.config.apiKey}`;
    return headers;
  }
  protected requireConfig() {
    if (!this.config?.baseUrl || !this.config.model) {
      throw new Error("Base URL and model are required");
    }
    return this.config;
  }
  async healthCheck(): Promise<HealthCheckResult> {
    const config = this.requireConfig();
    const started = performance.now();
    try {
      const response = await fetch(`${config.baseUrl}/models`, { headers: this.headers() });
      if (!response.ok)
        throw Object.assign(new Error(await response.text()), { status: response.status });
      return {
        ok: true,
        message: "Connection successful",
        latencyMs: Math.round(performance.now() - started),
      };
    } catch (error) {
      const normalized = normalizeError(error, (error as any)?.status);
      return {
        ok: false,
        message: normalized.message,
        latencyMs: Math.round(performance.now() - started),
      };
    }
  }
  async listModels(): Promise<ModelInfo[]> {
    const config = this.requireConfig();
    const response = await fetch(`${config.baseUrl}/models`, { headers: this.headers() });
    if (!response.ok) throw new Error(`Model listing failed (${response.status})`);
    const json = await response.json();
    return (json.data ?? []).map((model: { id: string }) => ({ id: model.id, name: model.id }));
  }

  async *sendMessage(request: AgentRequest, signal: AbortSignal): AsyncIterable<AgentEvent> {
    const config = this.requireConfig();
    const responses = config.apiMode === "responses";
    const endpoint = responses ? "/responses" : "/chat/completions";
    const body = responses
      ? { model: config.model, input: request.messages, stream: true }
      : {
          model: config.model,
          messages: request.messages.map(({ role, content }) => ({ role, content })),
          stream: true,
        };
    yield { type: "status", status: "connecting", message: "Connecting" };
    try {
      const response = await fetch(`${config.baseUrl}${endpoint}`, {
        method: "POST",
        headers: this.headers(),
        body: JSON.stringify(body),
        signal,
      });
      if (!response.ok || !response.body) {
        const detail = await response.text();
        throw Object.assign(new Error(detail || response.statusText), { status: response.status });
      }
      yield { type: "status", status: "streaming", message: "Streaming" };
      for await (const event of parseSse(response.body, signal)) {
        if (event.data === "[DONE]") break;
        yield* this.translateEvent(event, responses);
      }
      yield { type: "completed", result: { taskId: request.id } };
    } catch (error) {
      if (signal.aborted) {
        yield { type: "status", status: "cancelled", message: "Stopped" };
        return;
      }
      yield { type: "error", error: normalizeError(error, (error as any)?.status) };
    }
  }

  protected *translateEvent(event: SseEvent, responses: boolean): Iterable<AgentEvent> {
    let data: any;
    try {
      data = JSON.parse(event.data);
    } catch {
      return;
    }
    const eventType = data.type ?? event.event;
    if (responses) {
      const delta =
        data.delta ?? (eventType === "response.output_text.delta" ? data.delta : undefined);
      if (typeof delta === "string") yield { type: "text_delta", content: delta };
      if (eventType === "response.error" || data.error) {
        yield {
          type: "error",
          error: normalizeError(new Error(data.error?.message ?? "Invalid response")),
        };
      }
      return;
    }
    const content = data.choices?.[0]?.delta?.content;
    if (typeof content === "string") yield { type: "text_delta", content };
  }

  protected toolFromData(data: any): ToolActivity {
    return {
      id: data.id ?? crypto.randomUUID(),
      name: data.name ?? data.tool ?? "Hermes tool",
      summary: data.message ?? data.summary ?? "Tool activity",
      status:
        data.status === "error" ? "error" : data.status === "completed" ? "success" : "running",
      startedAt: data.started_at ?? new Date().toISOString(),
      completedAt: data.completed_at,
    };
  }
}
