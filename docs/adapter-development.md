# Adapter Development

Implement `AgentAdapter` from `src/types/agent.ts`.

- Declare capabilities accurately.
- Convert every provider event to a normalized `AgentEvent`.
- Honor `AbortSignal`.
- Normalize authentication, timeout, invalid response, and service errors.
- Never store secrets inside an adapter profile.
- Do not display approval controls unless the backend can receive approval decisions.
- Test streaming frame boundaries and malformed responses.

The Hermes adapter extends the generic OpenAI-compatible adapter because Hermes exposes compatible
Chat Completions and Responses APIs. Hermes-only session headers and tool events remain isolated in
the specialization.
