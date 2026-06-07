import { ShieldCheck, Sparkles } from "lucide-react";
import { t } from "../../i18n";
import { useAppStore } from "../../stores/appStore";

export function Onboarding() {
  const { settings, updateSettings } = useAppStore();
  if (settings.onboardingComplete) return null;
  return (
    <div className="modal-backdrop onboarding">
      <section className="modal">
        <span className="hero-mark">
          <Sparkles size={24} />
        </span>
        <h1>AgentHalo</h1>
        <p>{t(settings.language, "onboardingIntro")}</p>
        <label>
          {t(settings.language, "language")}
          <select
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value as "en" | "zh-CN" })}
          >
            <option value="en">English</option>
            <option value="zh-CN">简体中文</option>
          </select>
        </label>
        <div className="privacy-note">
          <ShieldCheck size={17} />
          <span>{t(settings.language, "noTelemetry")}</span>
        </div>
        <button
          className="primary full"
          onClick={() => updateSettings({ onboardingComplete: true })}
        >
          {t(settings.language, "enterDemo")}
        </button>
      </section>
    </div>
  );
}
