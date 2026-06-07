# AGENTS.md

## Project

AgentHalo is a cross-platform Tauri 2 desktop control center for AI agents.

## Commands

- Install: `pnpm install`
- Frontend dev: `pnpm dev`
- Desktop dev: `pnpm tauri dev`
- Check all: `pnpm check`
- Desktop build: `pnpm tauri build`

## Rules

- Never store API keys in frontend storage, config files, logs, fixtures, or source control.
- React components consume only normalized `AgentAdapter` events.
- Keep all native behavior behind Rust commands or official Tauri plugins.
- Do not add unrestricted shell permissions.
- Keep Tauri capabilities minimal.
- Update `PLAN.md` when a milestone changes.
