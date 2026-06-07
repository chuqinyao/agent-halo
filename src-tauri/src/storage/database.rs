use std::{fs, path::PathBuf};

use rusqlite::{Connection, params};
use serde::Serialize;
use serde_json::Value;
use tauri::{AppHandle, Manager};

use crate::error::AppError;

const MIGRATIONS: &[&str] = &[include_str!("../../migrations/001_initial.sql")];

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionSummary {
    id: i64,
    title: String,
    updated_at: String,
}

fn database_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    app.path()
        .app_data_dir()
        .map(|path| path.join("agent-halo.sqlite3"))
        .map_err(|error| AppError::Storage(error.to_string()))
}

fn connection(app: &AppHandle) -> Result<Connection, AppError> {
    let path = database_path(app)?;
    fs::create_dir_all(path.parent().unwrap())
        .map_err(|error| AppError::Storage(error.to_string()))?;
    let mut connection =
        Connection::open(path).map_err(|error| AppError::Storage(error.to_string()))?;
    migrate(&mut connection)?;
    Ok(connection)
}

fn migrate(connection: &mut Connection) -> Result<(), AppError> {
    connection
        .execute_batch(
            "CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY);",
        )
        .map_err(|error| AppError::Storage(error.to_string()))?;
    for (index, migration) in MIGRATIONS.iter().enumerate() {
        let version = index as i64 + 1;
        let applied: bool = connection
            .query_row(
                "SELECT EXISTS(SELECT 1 FROM schema_migrations WHERE version = ?1)",
                [version],
                |row| row.get(0),
            )
            .map_err(|error| AppError::Storage(error.to_string()))?;
        if !applied {
            let transaction = connection
                .transaction()
                .map_err(|error| AppError::Storage(error.to_string()))?;
            transaction
                .execute_batch(migration)
                .map_err(|error| AppError::Storage(error.to_string()))?;
            transaction
                .execute(
                    "INSERT INTO schema_migrations(version) VALUES (?1)",
                    [version],
                )
                .map_err(|error| AppError::Storage(error.to_string()))?;
            transaction
                .commit()
                .map_err(|error| AppError::Storage(error.to_string()))?;
        }
    }
    Ok(())
}

#[tauri::command]
pub fn save_session(app: AppHandle, title: String, messages: Vec<Value>) -> Result<(), AppError> {
    let payload =
        serde_json::to_string(&messages).map_err(|error| AppError::Storage(error.to_string()))?;
    connection(&app)?
        .execute(
            "INSERT INTO sessions(title, messages_json, updated_at) VALUES (?1, ?2, datetime('now'))",
            params![title, payload],
        )
        .map(|_| ())
        .map_err(|error| AppError::Storage(error.to_string()))
}

#[tauri::command]
pub fn list_sessions(app: AppHandle) -> Result<Vec<SessionSummary>, AppError> {
    let connection = connection(&app)?;
    let mut query = connection
        .prepare("SELECT id, title, updated_at FROM sessions ORDER BY updated_at DESC LIMIT 100")
        .map_err(|error| AppError::Storage(error.to_string()))?;
    query
        .query_map([], |row| {
            Ok(SessionSummary {
                id: row.get(0)?,
                title: row.get(1)?,
                updated_at: row.get(2)?,
            })
        })
        .map_err(|error| AppError::Storage(error.to_string()))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|error| AppError::Storage(error.to_string()))
}

#[tauri::command]
pub fn load_session(app: AppHandle, id: i64) -> Result<Vec<Value>, AppError> {
    let connection = connection(&app)?;
    let payload: String = connection
        .query_row(
            "SELECT messages_json FROM sessions WHERE id = ?1",
            [id],
            |row| row.get(0),
        )
        .map_err(|error| AppError::Storage(error.to_string()))?;
    serde_json::from_str(&payload).map_err(|error| AppError::Storage(error.to_string()))
}

#[tauri::command]
pub fn clear_history(app: AppHandle) -> Result<(), AppError> {
    connection(&app)?
        .execute("DELETE FROM sessions", [])
        .map(|_| ())
        .map_err(|error| AppError::Storage(error.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn applies_migrations_once() {
        let mut connection = Connection::open_in_memory().unwrap();
        migrate(&mut connection).unwrap();
        migrate(&mut connection).unwrap();
        let count: i64 = connection
            .query_row("SELECT COUNT(*) FROM schema_migrations", [], |row| {
                row.get(0)
            })
            .unwrap();
        assert_eq!(count, MIGRATIONS.len() as i64);
    }
}
