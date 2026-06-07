const SECRET_KEYS: &[&str] = &[
    "authorization",
    "api_key",
    "apikey",
    "token",
    "session_key",
    "x-hermes-session-key",
];

pub fn redact_text(input: &str) -> String {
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
            line.replace(std::env::var("HOME").as_deref().unwrap_or(""), "~")
        })
        .collect::<Vec<_>>()
        .join("\n")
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
}
