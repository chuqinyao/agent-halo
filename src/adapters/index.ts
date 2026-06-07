import type { AgentAdapter } from "../types/agent";
import { HermesAdapter } from "./hermes/HermesAdapter";
import { LocalCliAdapter } from "./cli/LocalCliAdapter";
import { MockAdapter } from "./mock/MockAdapter";
import { OpenAICompatibleAdapter } from "./openai-compatible/OpenAICompatibleAdapter";

export const adapters: Record<string, AgentAdapter> = {
  mock: new MockAdapter(),
  "openai-compatible": new OpenAICompatibleAdapter(),
  hermes: new HermesAdapter(),
  "local-cli": new LocalCliAdapter(),
};
