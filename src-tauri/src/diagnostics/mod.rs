use std::collections::BTreeMap;

use tauri::{AppHandle, Manager};

use crate::{error::AppError, security::redact::redact_text};

#[tauri::command]
pub fn get_diagnostics(app: AppHandle) -> Result<BTreeMap<String, String>, AppError> {
    let mut values = BTreeMap::new();
    values.insert("app_version".into(), app.package_info().version.to_string());
    values.insert("operating_system".into(), std::env::consts::OS.into());
    values.insert("architecture".into(), std::env::consts::ARCH.into());
    values.insert(
        "data_directory".into(),
        app.path()
            .app_data_dir()
            .map(|path| redact_text(&path.display().to_string()))
            .unwrap_or_else(|_| "Unavailable".into()),
    );
    values.insert(
        "credential_storage".into(),
        "System credential manager".into(),
    );
    values.insert("telemetry".into(), "Disabled".into());
    values.insert(
        "log_directory".into(),
        app.path()
            .app_log_dir()
            .map(|path| redact_text(&path.display().to_string()))
            .unwrap_or_else(|_| "Unavailable".into()),
    );
    if let Ok(Some(monitor)) = app.primary_monitor() {
        values.insert(
            "primary_display".into(),
            format!(
                "{}x{} @ {}x",
                monitor.size().width,
                monitor.size().height,
                monitor.scale_factor()
            ),
        );
    }
    values.insert(
        "proxy_environment".into(),
        if std::env::var_os("HTTPS_PROXY").is_some() || std::env::var_os("HTTP_PROXY").is_some() {
            "Configured (value redacted)".into()
        } else {
            "Not configured".into()
        },
    );
    Ok(values)
}

#[tauri::command]
pub fn export_diagnostics(app: AppHandle) -> Result<String, AppError> {
    let report = get_diagnostics(app)?
        .into_iter()
        .map(|(key, value)| format!("{key}: {value}"))
        .collect::<Vec<_>>()
        .join("\n");
    Ok(redact_text(&report))
}
