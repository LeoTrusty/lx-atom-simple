import {
  createDeepAgent,
  createHarnessProfile,
  FilesystemBackend,
  registerHarnessProfile,
} from "deepagents";
import { MemorySaver } from "@langchain/langgraph-checkpoint";
import type { ImplementerInput, ImplementerResult } from "./types";
import { SYSTEM_POLICY } from "./policy/system";
import { checkpointerKey } from "./checkpointer";
import { createChatModel } from "./model";
import { buildSystemPromptWithDesignSkill } from "./skills/loadSkill";

/** Exported for Worker startup assert / unit tests. */
export const IMPLEMENTER_EXCLUDED_TOOLS = [
  "execute",
  "task",
  "delete",
] as const;

const implementerProfile = createHarnessProfile({
  /** No default general-purpose subagent; host owns delegation policy. */
  generalPurposeSubagent: { enabled: false },
  /** No shell execute; no `task` delegation; no `delete` (aligned §3). */
  excludedTools: [...IMPLEMENTER_EXCLUDED_TOOLS],
});

let profilesRegistered = false;

function ensureProfiles(): void {
  if (profilesRegistered) return;
  registerHarnessProfile("openai", implementerProfile);
  registerHarnessProfile("google", implementerProfile);
  profilesRegistered = true;
}

/**
 * Build Worker entry: Deep Agents `createDeepAgent`.
 * Streams tokens/tools via `onEvent` when provided.
 */
export async function createImplementer(
  input: ImplementerInput,
): Promise<ImplementerResult> {
  ensureProfiles();

  let model;
  try {
    model = createChatModel(input.provider, input.keys);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  const checkpointer = new MemorySaver();
  const systemPrompt = buildSystemPromptWithDesignSkill(
    SYSTEM_POLICY,
    input.designSkillId,
    input.siteLocale,
  );
  const agent = createDeepAgent({
    model,
    systemPrompt,
    backend: new FilesystemBackend({
      rootDir: input.taskRoot,
      virtualMode: true,
    }),
    checkpointer,
    subagents: [],
  });

  const threadId = checkpointerKey(input.taskId);
  try {
    const stream = agent.streamEvents(
      { messages: [{ role: "user", content: input.briefOrMessage }] },
      {
        version: "v2",
        configurable: { thread_id: threadId },
      },
    );

    for await (const ev of stream) {
      fanOutStreamEvent(ev, input.onEvent);
    }

    return { ok: true, agentRunId: threadId };
  } catch (err) {
    return {
      ok: false,
      agentRunId: threadId,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function fanOutStreamEvent(
  ev: { event?: string; name?: string; data?: unknown },
  onEvent?: ImplementerInput["onEvent"],
): void {
  if (!onEvent) return;
  const event = String(ev.event ?? "");
  const data = ev.data as Record<string, unknown> | undefined;

  if (event === "on_chat_model_stream") {
    const chunk = data?.chunk as
      | { content?: unknown }
      | undefined;
    const text = contentToText(chunk?.content);
    if (text) onEvent({ kind: "text-delta", text });
    return;
  }

  if (event === "on_tool_start") {
    const name = String(ev.name ?? data?.name ?? "tool");
    onEvent({ kind: "tool", name, detail: "start" });
    return;
  }

  if (event === "on_tool_end") {
    const name = String(ev.name ?? data?.name ?? "tool");
    const output = data?.output;
    const detail =
      typeof output === "string"
        ? output.slice(0, 200)
        : output
          ? JSON.stringify(output).slice(0, 200)
          : "done";
    onEvent({ kind: "tool", name, detail });
  }
}

function contentToText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return String((part as { text: unknown }).text ?? "");
        }
        return "";
      })
      .join("");
  }
  return "";
}
