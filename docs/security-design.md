# Security Design

## Trust Boundaries

- React is untrusted presentation code and has only minimal Tauri capabilities.
- Rust commands validate data before filesystem, database, credential, or window operations.
- Agent services are external systems and may run powerful tools.

## Controls

- API keys use macOS Keychain or Windows Credential Manager through `keyring`.
- Settings reject common sensitive field names.
- Diagnostics replace secret-bearing lines and home directory paths.
- CSP restricts scripts and permits network connections needed by explicitly configured services.
- There is no Tauri shell plugin or unrestricted process command.
- CLI definitions use a fixed executable and argument array and are disabled by default.
- SQLite schema migrations are transactional.
- Telemetry is disabled.

Powerful Hermes instances should bind to `127.0.0.1`. Exposing an agent with terminal tools to a
LAN or `0.0.0.0` materially increases risk and requires authentication.
