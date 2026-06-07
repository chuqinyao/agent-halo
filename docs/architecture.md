# Architecture

AgentHalo separates provider protocols, application state, UI, and native platform behavior.

```mermaid
flowchart LR
  UI[React features] --> Store[Zustand state machine]
  Store --> Adapter[AgentAdapter contract]
  Adapter --> Mock[Mock]
  Adapter --> OpenAI[OpenAI-compatible]
  OpenAI --> Hermes[Hermes specialization]
  Store --> Bridge[Tauri commands and official plugins]
  Bridge --> Keychain[System credentials]
  Bridge --> SQLite[SQLite history]
  Bridge --> Platform[Window positioning]
```

React components only consume normalized `AgentEvent` values. Provider-specific payloads stay in
adapters. Rust owns secrets, local persistence, diagnostics, and platform window behavior.

Settings JSON is non-sensitive and written atomically. Conversation history is versioned through
SQLite migrations. The local CLI adapter is a disabled framework and never uses `shell=true`.
