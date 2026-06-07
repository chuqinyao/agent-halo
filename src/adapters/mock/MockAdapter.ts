import type {
  AgentAdapter,
  AgentConnectionConfig,
  AgentEvent,
  AgentRequest,
  HealthCheckResult,
  ToolActivity,
} from "../../types/agent";

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

export class MockAdapter implements AgentAdapter {
  id = "mock";
  name = "Offline Demo";
  capabilities = {
    streaming: true,
    tools: true,
    approvals: true,
    images: true,
    files: true,
    cancellation: true,
    modelListing: true,
  };

  async connect(_config: AgentConnectionConfig) {}
  async disconnect() {}
  async healthCheck(): Promise<HealthCheckResult> {
    return { ok: true, message: "Offline demo is ready", latencyMs: 0 };
  }
  async listModels() {
    return [{ id: "mock-agent", name: "Mock Agent" }];
  }
  async cancel(_taskId: string) {}
  async approveAction(_approvalId: string) {}
  async rejectAction(_approvalId: string) {}

  async *sendMessage(request: AgentRequest, signal: AbortSignal): AsyncIterable<AgentEvent> {
    const originalPrompt = request.messages.at(-1)?.content ?? "";
    const prompt = originalPrompt.toLowerCase();
    const chinese = /[\u3400-\u9fff]/.test(originalPrompt);
    yield {
      type: "status",
      status: "thinking",
      message: chinese ? "正在规划回复" : "Planning a response",
    };
    await sleep(260, signal);
    if (prompt.includes("error")) {
      yield {
        type: "error",
        error: {
          kind: "UnknownError",
          title: chinese ? "演示错误" : "Demo error",
          message: chinese
            ? "这是离线适配器模拟的错误。"
            : "This is a simulated error from the offline adapter.",
          suggestion: chinese ? "请换一条消息重试。" : "Retry with another message.",
          retryable: true,
        },
      };
      return;
    }
    if (prompt.includes("approve") || prompt.includes("approval") || prompt.includes("审批")) {
      yield {
        type: "approval_required",
        approval: {
          id: crypto.randomUUID(),
          agentName: this.name,
          operationType: chinese ? "演示文件修改" : "Demo file change",
          summary: chinese ? "写入一份示例报告" : "Write a sample report",
          impact: chinese
            ? "将覆盖仅用于演示的虚拟文件。"
            : "Would overwrite a demo-only virtual file.",
          details: chinese
            ? "Mock Adapter 不会修改任何真实文件。"
            : "No real file will be changed by the Mock Adapter.",
          canRespond: true,
        },
      };
      return;
    }
    if (prompt.includes("tool") || prompt.includes("工具")) {
      const tool: ToolActivity = {
        id: crypto.randomUUID(),
        name: "demo_search",
        summary: chinese ? "正在搜索离线演示索引" : "Searching the offline demonstration index",
        status: "running",
        startedAt: new Date().toISOString(),
      };
      yield { type: "tool_started", tool };
      await sleep(500, signal);
      yield {
        type: "tool_finished",
        tool: { ...tool, status: "success", completedAt: new Date().toISOString() },
      };
    }
    yield { type: "status", status: "streaming", message: chinese ? "正在生成" : "Writing" };
    const reply = chinese
      ? "AgentHalo 正在离线演示模式下运行。无需 API 密钥即可测试流式回复、工具、审批、错误和取消。"
      : "AgentHalo is running in offline demo mode. Streaming, tools, approvals, errors, and cancellation can all be tested without an API key.";
    for (const token of reply.split(/(\s+)/)) {
      await sleep(45, signal);
      yield { type: "text_delta", content: token };
    }
    yield { type: "completed", result: { taskId: request.id } };
  }
}
