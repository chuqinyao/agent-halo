# Release Guide

Tag releases use `.github/workflows/release.yml` to build unsigned macOS and Windows artifacts and
generate SHA-256 checksums. Configure signing only when credentials are available.

## macOS

For public distribution, use an Apple Developer ID Application certificate and notarization
credentials. Common GitHub secrets include `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`,
`APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_PASSWORD`, and `APPLE_TEAM_ID`. Without signing and
notarization, Gatekeeper warns users.

Build locally:

```bash
pnpm tauri build --bundles app,dmg
```

Apple Silicon is built on this development host. Intel or universal binaries require an Intel
target and appropriate CI runner or universal build workflow.

## Windows

Use an Authenticode code-signing certificate for public distribution. Store certificate material
and password as protected GitHub secrets and configure Tauri's Windows signing command. Unsigned
NSIS installers trigger SmartScreen warnings.

Build on Windows:

```powershell
pnpm tauri build --bundles nsis
```
