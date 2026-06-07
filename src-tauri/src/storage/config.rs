use std::{fs, path::PathBuf};

use serde_json::Value;
use tauri::{AppHandle, Manager};

use crate::error::AppError;

fn settings_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    app.path()
        .app_config_dir()
        .map(|path| path.join("settings.json"))
        .map_err(|error| AppError::Configuration(error.to_string()))
}

fn validate_no_secrets(value: &Value) -> Result<(), AppError> {
    let serialized = value.to_string().to_lowercase();
    for key in [
        "apikey",
        "api_key",
        "authorization",
        "token",
        "sessionkey",
        "session_key",
    ] {
        if serialized.contains(key) {
            return Err(AppError::Configuration(format!(
                "sensitive field `{key}` cannot be saved in settings"
            )));
        }
    }
    Ok(())
}

#[tauri::command]
pub fn export_configuration(app: AppHandle) -> Result<String, AppError> {
    let value = load_settings(app)?.unwrap_or_else(|| serde_json::json!({}));
    validate_no_secrets(&value)?;
    serde_json::to_string_pretty(&value).map_err(|error| AppError::Configuration(error.to_string()))
}

#[tauri::command]
pub fn import_configuration(app: AppHandle, value: String) -> Result<(), AppError> {
    let parsed: Value =
        serde_json::from_str(&value).map_err(|error| AppError::Configuration(error.to_string()))?;
    save_settings(app, parsed)
}

#[tauri::command]
pub fn load_settings(app: AppHandle) -> Result<Option<Value>, AppError> {
    let path = settings_path(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    let data =
        fs::read_to_string(path).map_err(|error| AppError::Configuration(error.to_string()))?;
    serde_json::from_str(&data)
        .map(Some)
        .map_err(|error| AppError::Configuration(format!("settings are damaged: {error}")))
}

#[tauri::command]
pub fn save_settings(app: AppHandle, settings: Value) -> Result<(), AppError> {
    validate_no_secrets(&settings)?;
    let path = settings_path(&app)?;
    fs::create_dir_all(path.parent().unwrap())
        .map_err(|error| AppError::Configuration(error.to_string()))?;
    let temporary = path.with_extension("tmp");
    fs::write(
        &temporary,
        serde_json::to_vec_pretty(&settings)
            .map_err(|error| AppError::Configuration(error.to_string()))?,
    )
    .map_err(|error| AppError::Configuration(error.to_string()))?;
    fs::rename(temporary, path).map_err(|error| AppError::Configuration(error.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn rejects_sensitive_config_fields() {
        assert!(validate_no_secrets(&json!({"apiKey": "secret"})).is_err());
        assert!(validate_no_secrets(&json!({"model": "demo"})).is_ok());
    }
}
