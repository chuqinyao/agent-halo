import { describe, expect, it } from "vitest";
import { parseSse } from "../adapters/core/sse";

function stream(chunks: string[]) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
      controller.close();
    },
  });
}

describe("parseSse", () => {
  it("parses split frames and named events", async () => {
    const result = [];
    for await (const event of parseSse(
      stream(['event: token\ndata: {"delta":"a"}\n', "\ndata: [DONE]\n\n"]),
    )) {
      result.push(event);
    }
    expect(result).toEqual([
      { event: "token", data: '{"delta":"a"}' },
      { event: "message", data: "[DONE]" },
    ]);
  });
});
