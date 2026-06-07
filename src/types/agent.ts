export type AgentStatus =
  | "idle"
  | "connecting"
  | "thinking"
  | "streaming"
  | "tool_running"
  | "waiting_approval"
  | "success"
  | "error"
  | "offline"
  | "cancelled";

export type ErrorKind =
  | "NetworkError"
  | "AuthenticationError"
  | "TimeoutError"
  | "InvalidResponseError"
  | "AgentUnavailableError"
  | "PermissionError"
  | "FileError"
  | "ConfigurationError"
  | "ProcessError"
  | "UnknownError";

export interface NormalizedAgentError {
  kind: ErrorKind;
  title: string;
  message: string;
  suggestion: string;
  technicalDetails?: string;
  retryable: boolean;
  statusCode?: number;
}

export interface AgentCapabilities {
  streaming: boolean;
  tools: boolean;
  approvals: boolean;
  images: boolean;
  files: boolean;
  cancellation: boolean;
  modelListing: boolean;
}

export interface ModelInfo {
  id: string;
  name: string;
}

export interface HealthCheckResult {
  ok: boolean;
  message: string;
  latencyMs?: number;
}

export interface AgentConnectionConfig {
  baseUrl: string;
  model: string;
  apiKey?: string;
  customHeaders?: Record<string, string>;
  timeoutMs?: number;
  apiMode?: "chat-completions" | "responses";
  sessionId?: string;
  sessionKey?: string;
}

export interface AgentRequest {
  id: string;
  messages: ChatMessage[];
  attachments?: FileAttachment[];
}

export interface ToolActivity {
  id: string;
  name: string;
  summary: string;
  status: "running" | "success" | "error";
  startedAt: string;
  completedAt?: string;
}

export interface ApprovalRequest {
  id: string;
  agentName: string;
  operationType: string;
  summary: string;
  impact: string;
  details?: string;
  canRespond: boolean;
}

export interface AgentResult {
  taskId?: string;
  responseId?: string;
}

export type AgentEvent =
  | { type: "connected" }
  | { type: "status"; status: AgentStatus; message?: string }
  | { type: "text_delta"; content: string }
  | { type: "tool_started"; tool: ToolActivity }
  | { type: "tool_updated"; tool: ToolActivity }
  | { type: "tool_finished"; tool: ToolActivity }
  | { type: "approval_required"; approval: ApprovalRequest }
  | { type: "completed"; result?: AgentResult }
  | { type: "error"; error: NormalizedAgentError };

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  status?: "streaming" | "complete" | "error";
}

export interface FileAttachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  path?: string;
  content?: string;
  kind: "text" | "image" | "pdf";
}

export interface AgentAdapter {
  id: string;
  name: string;
  capabilities: AgentCapabilities;
  connect(config: AgentConnectionConfig): Promise<void>;
  disconnect(): Promise<void>;
  healthCheck(): Promise<HealthCheckResult>;
  listModels?(): Promise<ModelInfo[]>;
  sendMessage(request: AgentRequest, signal: AbortSignal): AsyncIterable<AgentEvent>;
  cancel?(taskId: string): Promise<void>;
  approveAction?(approvalId: string): Promise<void>;
  rejectAction?(approvalId: string): Promise<void>;
}
