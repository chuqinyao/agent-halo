# ADR 0003: Split Sensitive and Non-Sensitive Data

Status: Accepted

API keys and sensitive tokens use the operating system credential manager. Non-sensitive settings
use an atomic JSON file. Conversation history and audit summaries use versioned SQLite migrations.
No application data is stored in `localStorage`.
