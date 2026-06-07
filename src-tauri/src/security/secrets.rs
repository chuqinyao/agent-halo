use crate::error::AppError;

const SERVICE: &str = "com.agenthalo.app";

#[tauri::command]
pub fn set_secret(profile_id: String, value: String) -> Result<(), AppError> {
    if profile_id.trim().is_empty() || value.is_empty() {
        return Err(AppError::Credential(
            "profile and secret are required".into(),
        ));
    }
    keyring::Entry::new(SERVICE, &profile_id)
        .map_err(|error| AppError::Credential(error.to_string()))?
        .set_password(&value)
        .map_err(|error| AppError::Credential(error.to_string()))
}

#[tauri::command]
pub fn get_secret(profile_id: String) -> Result<Option<String>, AppError> {
    let entry = keyring::Entry::new(SERVICE, &profile_id)
        .map_err(|error| AppError::Credential(error.to_string()))?;
    match entry.get_password() {
        Ok(value) => Ok(Some(value)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(error) => Err(AppError::Credential(error.to_string())),
    }
}
