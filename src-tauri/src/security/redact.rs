const SECRET_KEYS: &[&str] = &[
    "authorization",
    "api_key",
    "apikey",
    "token",
    "session_key",
    "x-hermes-session-key",
];

pub fn redact_text(input: &str) -> String {
    let home = std::env::var("HOME").ok().filter(|value| !value.is_empty());

    input
        .lines()
        .map(|line| {
            let lower = line.to_lowercase();
            if SECRET_KEYS.iter().any(|key| lower.contains(key)) {
                if let Some((name, _)) = line.split_once(':') {
                    return format!("{name}: [REDACTED]");
                }
                if let Some((name, _)) = line.split_once('=') {
                    return format!("{name}=[REDACTED]");
                }
                return "[REDACTED]".into();
            }
            redact_home(line, home.as_deref())
        })
        .collect::<Vec<_>>()
        .join("\n")
}

fn redact_home(line: &str, home: Option<&str>) -> String {
    home.map_or_else(|| line.to_string(), |value| line.replace(value, "~"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn redacts_sensitive_lines() {
        let value = redact_text("Authorization: Bearer secret\nmodel: demo\nAPI_KEY=secret");
        assert!(!value.contains("Bearer secret"));
        assert!(!value.contains("API_KEY=secret"));
        assert!(value.contains("model: demo"));
    }

    #[test]
    fn preserves_text_without_a_home_directory() {
        assert_eq!(redact_home("model: demo", None), "model: demo");
    }
}
