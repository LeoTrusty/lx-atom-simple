import type { ModelProvider } from "@atoms/shared";
import type { ModelKeys } from "./model";

export type ImplementerStreamEvent =
  | { kind: "text-delta"; text: string }
  | { kind: "tool"; name: string; detail?: string }
  | { kind: "plan"; text: string };

export interface ImplementerInput {
  taskId: string;
  projectId: string;
  taskRoot: string;
  briefOrMessage: string;
  /** Project-level TypeUI design skill id; null/unknown → clean. */
  designSkillId?: string | null;
  provider: ModelProvider;
  keys?: ModelKeys;
  /** Optional fan-out while the agent runs (token / tool progress). */
  onEvent?: (event: ImplementerStreamEvent) => void;
}

export interface ImplementerResult {
  ok: boolean;
  agentRunId?: string;
  error?: string;
}

export interface CommitInput {
  taskRoot: string;
  projectId: string;
  revisionId: string;
}

export interface CommitResult {
  ok: boolean;
  pageCount: number;
  blobPrefix?: string;
  reason?: string;
}
