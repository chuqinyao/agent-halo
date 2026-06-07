# AgentHalo Delivery Plan

Updated: 2026-06-07

## Milestones

- [x] M0: Inspect environment, verify official Tauri and Hermes documentation, initialize repository plan.
- [x] M1: Create the Tauri window, island UI, and offline Mock Adapter.
- [x] M2: Implement streaming chat, task state machine, cancellation, and retries.
- [x] M3: Implement OpenAI-compatible and Hermes adapters plus disabled local CLI framework.
- [ ] M4: Implement files, approvals, history, settings, search, and onboarding. Core flow is
      complete; confirmed text/PDF extraction remains.
- [ ] M5: Implement positioning, tray, shortcut, autostart, notifications, and multi-monitor
      preferences. Core native behavior is complete; cursor-follow and fixed monitor identities remain.
- [x] M6: Implement credential storage, SQLite migrations, redacted diagnostics, and config import/export.
- [x] M7: Complete tests, internationalization, accessibility, and open-source documentation.
- [x] M8: Complete CI/release workflows, build a local macOS package, and run final verification.

## Verified Facts

- Development host: macOS 26.5.1, Apple Silicon.
- Rust: stable 1.96.0.
- Hermes is not installed on this host.
- Official Hermes API server default: `http://127.0.0.1:8642`, started with `hermes gateway`.
- Hermes API server supports `/health`, `/v1/models`, `/v1/chat/completions`, `/v1/responses`,
  `X-Hermes-Session-Id`, `X-Hermes-Session-Key`, and structured tool progress.

## Known Limits

- Windows behavior can be implemented and checked by CI configuration, but cannot be run locally on this host.
- Signed and notarized packages require owner-provided signing credentials.
- macOS notch safe-area detection, cursor-follow display selection, PDF extraction, and Windows
  real-device validation remain roadmap items.
