import { describe, expect, it } from "vitest";
import { MockAdapter } from "../adapters/mock/MockAdapter";

describe("MockAdapter", () => {
  it("streams a complete offline response", async () => {
    const adapter = new MockAdapter();
    const events = [];
    for await (const event of adapter.sendMessage(
      {
        id: "task",
        messages: [
          { id: "m", role: "user", content: "hello", createdAt: new Date().toISOString() },
        ],
      },
      new AbortController().signal,
    )) {
      events.push(event);
    }
    expect(events.some((event) => event.type === "text_delta")).toBe(true);
    expect(events.at(-1)?.type).toBe("completed");
  });

  it("emits approval only when requested", async () => {
    const adapter = new MockAdapter();
    const events = [];
    for await (const event of adapter.sendMessage(
      {
        id: "task",
        messages: [
          {
            id: "m",
            role: "user",
            content: "request approval",
            createdAt: new Date().toISOString(),
          },
        ],
      },
      new AbortController().signal,
    )) {
      events.push(event);
    }
    expect(events.at(-1)?.type).toBe("approval_required");
  });
});
