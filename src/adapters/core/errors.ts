import type { NormalizedAgentError } from "../../types/agent";

export function normalizeError(error: unknown, statusCode?: number): NormalizedAgentError {
  const detail = error instanceof Error ? error.message : String(error);
  if (statusCode === 401 || statusCode === 403) {
    return {
      kind: "AuthenticationError",
      title: "Authentication failed",
      message: "The service rejected the supplied credentials.",
      suggestion: "Check the API key or authentication headers.",
      technicalDetails: detail,
      retryable: false,
      statusCode,
    };
  }
  if (statusCode === 404) {
    return {
      kind: "AgentUnavailableError",
      title: "Endpoint not found",
      message: "The configured API endpoint is not available.",
      suggestion: "Check the base URL and selected API mode.",
      technicalDetails: detail,
      retryable: false,
      statusCode,
    };
  }
  if (statusCode && statusCode >= 500) {
    return {
      kind: "AgentUnavailableError",
      title: "Agent service unavailable",
      message: "The agent service returned an internal error.",
      suggestion: "Retry shortly or inspect the service logs.",
      technicalDetails: detail,
      retryable: true,
      statusCode,
    };
  }
  if (error instanceof DOMException && error.name === "AbortError") {
    return {
      kind: "TimeoutError",
      title: "Request stopped",
      message: "The request was cancelled or timed out.",
      suggestion: "Retry when ready.",
      technicalDetails: detail,
      retryable: true,
    };
  }
  if (error instanceof TypeError) {
    return {
      kind: "NetworkError",
      title: "Connection failed",
      message: "AgentHalo could not reach the configured service.",
      suggestion: "Check that the service is running and the URL is correct.",
      technicalDetails: detail,
      retryable: true,
    };
  }
  return {
    kind: "UnknownError",
    title: "Something went wrong",
    message: "AgentHalo could not complete the request.",
    suggestion: "Retry or open diagnostics for details.",
    technicalDetails: detail,
    retryable: true,
    statusCode,
  };
}
