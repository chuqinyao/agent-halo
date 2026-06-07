use std::path::{Component, Path};

pub fn is_safe_relative_path(path: &Path) -> bool {
    !path.is_absolute()
        && path.components().all(|part| {
            !matches!(
                part,
                Component::ParentDir | Component::RootDir | Component::Prefix(_)
            )
        })
}

pub fn validate_cli(program: &str, args: &[String]) -> Result<(), String> {
    if program.trim().is_empty() || program.contains('\0') {
        return Err("invalid executable".into());
    }
    if args.iter().any(|arg| arg.contains('\0')) {
        return Err("arguments may not contain null bytes".into());
    }
    Ok(())
}

#[tauri::command]
pub fn validate_cli_definition(program: String, args: Vec<String>) -> Result<(), String> {
    validate_cli(&program, &args)
}

#[tauri::command]
pub fn validate_relative_path(path: String) -> bool {
    is_safe_relative_path(Path::new(&path))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_path_traversal() {
        assert!(!is_safe_relative_path(Path::new("../secret")));
        assert!(is_safe_relative_path(Path::new("user/report.txt")));
    }

    #[test]
    fn validates_cli_argument_arrays() {
        assert!(validate_cli("/usr/bin/example", &["--json".into()]).is_ok());
        assert!(validate_cli("", &[]).is_err());
        assert!(validate_cli("example", &["bad\0arg".into()]).is_err());
    }
}
