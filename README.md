# AgentHalo

AgentHalo is a lightweight, always-available desktop control center for AI agents. It lives at
the top center of a macOS or Windows display, stays compact while work runs, and expands into a
focused conversation and activity panel.

The first release includes an offline demonstration adapter, OpenAI-compatible streaming APIs,
and Hermes Agent integration. It is built with Tauri 2, Rust, React, and TypeScript.

> AgentHalo is an independent third-party open-source project. It is not affiliated with or
> endorsed by Nous Research, Hermes, OpenAI, Apple, or Microsoft. Those names and trademarks
> belong to their respective owners. AgentHalo includes no third-party API service; users are
> responsible for provider access and model API charges.

[简体中文](README.zh-CN.md)

## Highlights

- Compact top-center capsule and expandable desktop panel
- Complete offline demo: streaming, tools, approvals, errors, cancellation
- OpenAI-compatible Chat Completions and Responses API streaming
- Hermes API health checks, sessions, and structured tool progress
- System credential storage for API keys
- SQLite conversation history and local search
- Global shortcut, system tray, autostart, notifications, and diagnostics
- English and Simplified Chinese, light/dark/system themes
- No telemetry

## Quick Start

Requirements: Node.js 22+, pnpm 10+, Rust stable, and the
[Tauri platform prerequisites](https://v2.tauri.app/start/prerequisites/).

```bash
git clone https://github.com/agent-halo/agent-halo.git
cd agent-halo
pnpm install
pnpm tauri dev
```

The first launch opens the offline demo. Try `use a tool`, `request approval`, or `error`.

## Connect Hermes

AgentHalo follows the official Hermes API server documentation:

1. Install and configure Hermes separately.
2. Enable the API server in `~/.hermes/.env`.
3. Start it with `hermes gateway`.
4. Select **Hermes Local** in AgentHalo settings.

The official default is `http://127.0.0.1:8642/v1`. AgentHalo never installs, modifies, or
removes a user's Hermes environment.

## Connect an OpenAI-Compatible Service

Select **OpenAI-Compatible**, set the base URL, model, and API mode, then save the API key.
The key is stored in macOS Keychain or Windows Credential Manager, never in normal settings.

## Verification

```bash
pnpm check
pnpm tauri build
```

Local macOS bundle:

```bash
pnpm tauri build --bundles app,dmg
```

Windows bundle (run on Windows):

```powershell
pnpm tauri build --bundles nsis
```

See [Development](docs/development.md), [Architecture](docs/architecture.md), and
[Release Guide](docs/release.md). The full Chinese workflow is available in
[完整操作流程](docs/完整操作流程.md).

## Security and Privacy

AgentHalo has no unrestricted shell permission and does not collect telemetry. Read
[SECURITY.md](SECURITY.md), [PRIVACY.md](PRIVACY.md), and [Security Design](docs/security-design.md)
before connecting an agent with powerful tools.

## License

MIT. Lucide icons are used under the ISC license.
