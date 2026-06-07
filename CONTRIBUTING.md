# Contributing

Thank you for improving AgentHalo.

1. Open an issue for significant behavior or architecture changes.
2. Create a focused branch.
3. Run `pnpm check`.
4. Describe security and platform implications in the pull request.
5. Never include credentials, private logs, or third-party copyrighted assets.

Adapters must normalize provider data into `AgentEvent` and must declare capabilities honestly.
Native permissions require a security rationale.
