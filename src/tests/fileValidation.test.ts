import { describe, expect, it } from "vitest";
import { validateFile } from "../features/files/fileValidation";

describe("file validation", () => {
  it("accepts supported text files", () => {
    const result = validateFile(new File(["hello"], "notes.md", { type: "text/markdown" }));
    expect(result.kind).toBe("text");
  });

  it("rejects unsupported files", () => {
    expect(() => validateFile(new File(["x"], "archive.zip"))).toThrow(/not a supported/);
  });
});
