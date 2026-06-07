use std::{fs, path::PathBuf};

use tauri::{AppHandle, Manager};

use crate::{error::AppError, security::redact::redact_text};

const MAX_LOG_BYTES: u64 = 1_000_000;

fn log_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    app.path()
        .app_log_dir()
        .map(|path| path.join("agent-halo.log"))
        .map_err(|error| AppError::Storage(error.to_string()))
}

#[tauri::command]
pub fn append_log(app: AppHandle, level: String, message: String) -> Result<(), AppError> {
    let path = log_path(&app)?;
    fs::create_dir_all(path.parent().unwrap())
        .map_err(|error| AppError::Storage(error.to_string()))?;
    if path.metadata().map(|metadata| metadata.len()).unwrap_or(0) > MAX_LOG_BYTES {
        let rotated = path.with_extension("log.1");
        let _ = fs::remove_file(&rotated);
        fs::rename(&path, rotated).map_err(|error| AppError::Storage(error.to_string()))?;
    }
    let line = format!(
        "{} [{}] {}\n",
        chrono::Utc::now().to_rfc3339(),
        level,
        redact_text(&message)
    );
    use std::io::Write;
    fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(path)
        .and_then(|mut file| file.write_all(line.as_bytes()))
        .map_err(|error| AppError::Storage(error.to_string()))
}
