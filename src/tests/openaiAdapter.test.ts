import { afterEach, describe, expect, it, vi } from "vitest";
import { HermesAdapter } from "../adapters/hermes/HermesAdapter";
import { OpenAICompatibleAdapter } from "../adapters/openai-compatible/OpenAICompatibleAdapter";

const message = {
  id: "m",
  role: "user" as const,
  content: "hello",
  createdAt: new Date().toISOString(),
};

afterEach(() => vi.restoreAllMocks());

describe("OpenAI-compatible adapter", () => {
  it("translates chat completion streaming chunks", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response('data: {"choices":[{"delta":{"content":"Hello"}}]}\n\ndata: [DONE]\n\n', {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        }),
      ),
    );
    const adapter = new OpenAICompatibleAdapter();
    await adapter.connect({ baseUrl: "http://127.0.0.1:9999/v1", model: "demo" });
    const events = [];
    for await (const event of adapter.sendMessage(
      { id: "task", messages: [message] },
      new AbortController().signal,
    )) {
      events.push(event);
    }
    expect(events).toContainEqual({ type: "text_delta", content: "Hello" });
    expect(events.at(-1)?.type).toBe("completed");
  });

  it.each([401, 404, 500])("normalizes HTTP %s", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("failure", { status })));
    const adapter = new OpenAICompatibleAdapter();
    await adapter.connect({ baseUrl: "http://127.0.0.1:9999/v1", model: "demo" });
    const events = [];
    for await (const event of adapter.sendMessage(
      { id: "task", messages: [message] },
      new AbortController().signal,
    )) {
      events.push(event);
    }
    expect(events.at(-1)?.type).toBe("error");
  });

  it("sends Hermes session headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"status":"ok"}'));
    vi.stubGlobal("fetch", fetchMock);
    const adapter = new HermesAdapter();
    await adapter.connect({
      baseUrl: "http://127.0.0.1:8642/v1",
      model: "hermes-agent",
      sessionId: "session-id",
      sessionKey: "session-key",
    });
    await adapter.healthCheck();
    expect(fetchMock.mock.calls[0][1].headers).toMatchObject({
      "X-Hermes-Session-Id": "session-id",
      "X-Hermes-Session-Key": "session-key",
    });
  });
});
