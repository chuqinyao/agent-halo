import { useEffect, useState } from "react";
import { t } from "../../i18n";
import { native } from "../../services/native";
import { useAppStore } from "../../stores/appStore";

export function DiagnosticsPanel({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<Record<string, string>>({});
  const [exported, setExported] = useState("");
  const language = useAppStore((state) => state.settings.language);
  const diagnosticName = (key: string) => {
    if (language === "en") return key.replaceAll("_", " ");
    const names: Record<string, string> = {
      app_version: "应用版本",
      operating_system: "操作系统",
      architecture: "处理器架构",
      data_directory: "数据目录",
      credential_storage: "凭据存储",
      telemetry: "遥测",
      log_directory: "日志目录",
      primary_display: "主显示器",
      proxy_environment: "代理环境",
    };
    return names[key] ?? key;
  };
  const diagnosticValue = (value: string) => {
    if (language === "en") return value;
    return value
      .replace("System credential manager", "系统凭据管理器")
      .replace("Disabled", "已关闭")
      .replace("Not configured", "未配置")
      .replace("Configured (value redacted)", "已配置（内容已脱敏）")
      .replace("Unavailable", "不可用");
  };
  useEffect(() => void native.diagnostics().then(setItems), []);
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header>
          <h2>{t(language, "diagnostics")}</h2>
          <button className="text-button" onClick={onClose}>
            {t(language, "done")}
          </button>
        </header>
        <dl className="diagnostic-list">
          {Object.entries(items).map(([key, value]) => (
            <div key={key}>
              <dt>{diagnosticName(key)}</dt>
              <dd>{diagnosticValue(value)}</dd>
            </div>
          ))}
        </dl>
        <button className="secondary" onClick={() => native.exportDiagnostics().then(setExported)}>
          {t(language, "previewReport")}
        </button>
        {exported && <pre>{exported}</pre>}
      </section>
    </div>
  );
}
