# Local Development

## Requirements

- Node.js 22+
- pnpm 10+
- Rust stable
- Platform prerequisites from the official Tauri documentation

## Commands

```bash
pnpm install
pnpm dev
pnpm tauri dev
pnpm check
pnpm tauri build
```

`pnpm dev` runs a browser preview. Native credentials, positioning, tray, shortcut, autostart, and
notifications are available only through `pnpm tauri dev`.

No real agent service is needed for development or CI; the Mock Adapter is complete and offline.
