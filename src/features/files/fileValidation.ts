import type { FileAttachment } from "../../types/agent";

const MAX_BYTES = 10 * 1024 * 1024;
const textExtensions = [
  "txt",
  "md",
  "markdown",
  "json",
  "js",
  "jsx",
  "ts",
  "tsx",
  "rs",
  "py",
  "css",
  "html",
  "yaml",
  "yml",
  "toml",
];

export function validateFile(file: File): FileAttachment {
  if (file.size > MAX_BYTES) throw new Error(`${file.name} exceeds the 10 MB limit.`);
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const kind = textExtensions.includes(extension)
    ? "text"
    : extension === "pdf"
      ? "pdf"
      : ["png", "jpg", "jpeg", "webp"].includes(extension)
        ? "image"
        : null;
  if (!kind) throw new Error(`${file.name} is not a supported file type.`);
  return {
    id: crypto.randomUUID(),
    name: file.name,
    size: file.size,
    mimeType: file.type || "application/octet-stream",
    kind,
  };
}
