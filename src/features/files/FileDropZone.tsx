import { FileText, X } from "lucide-react";
import { useState, type DragEvent } from "react";
import { t } from "../../i18n";
import { useAppStore } from "../../stores/appStore";
import { validateFile } from "./fileValidation";

export function FileDropZone() {
  const { attachments, addFiles, removeFile, settings } = useAppStore();
  const copy = (key: Parameters<typeof t>[1]) => t(settings.language, key);
  const [dropError, setDropError] = useState("");
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    try {
      addFiles(Array.from(event.dataTransfer.files).map(validateFile));
      setDropError("");
    } catch (error) {
      setDropError(
        settings.language === "zh-CN"
          ? copy("unsupportedFile")
          : error instanceof Error
            ? error.message
            : copy("unsupportedFile"),
      );
    }
  };
  return (
    <div className="file-area" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
      {attachments.map((file) => (
        <span className="file-chip" key={file.id}>
          <FileText size={13} />
          {file.name} · {(file.size / 1024).toFixed(1)} KB
          <button onClick={() => removeFile(file.id)} aria-label={`${copy("remove")} ${file.name}`}>
            <X size={12} />
          </button>
        </span>
      ))}
      {!attachments.length && <span>{copy("dropFiles")}</span>}
      {dropError && <span className="inline-error">{dropError}</span>}
    </div>
  );
}
