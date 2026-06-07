# ADR 0002: Normalize Agent Events

Status: Accepted

React components must not depend on provider payloads. Each adapter translates its protocol into
`AgentEvent`, which keeps UI behavior testable and permits future providers without component
rewrites.
