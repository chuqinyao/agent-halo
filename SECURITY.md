# Security Policy

## Reporting

Please report vulnerabilities privately through GitHub Security Advisories. Do not open a public
issue for an unpatched vulnerability. Include affected versions, reproduction steps, impact, and
any suggested mitigation.

## Guarantees

- Credentials are stored through the operating system credential manager.
- Normal settings, exports, logs, fixtures, and source code must not contain secrets.
- Tauri capabilities are minimal; unrestricted shell access is not enabled.
- Diagnostic output is redacted before display or export.
- Telemetry is disabled.

An agent with terminal or file tools can still cause harm on the machine where its service runs.
Use authentication, bind powerful local services to `127.0.0.1`, and review approvals carefully.
