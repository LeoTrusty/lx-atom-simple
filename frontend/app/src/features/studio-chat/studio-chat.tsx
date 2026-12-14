"use client";

import { api, ApiClientError } from "@/api/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { newClientRequestId } from "@/lib/id";
import {
  AssistantRuntimeProvider,
  fromThreadMessageLike,
  type ThreadMessage,
  type ThreadMessageLike,
  useExternalStoreRuntime,
} from "@assistant-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import { useTaskStream } from "./use-task-stream";

type ApiMessage = { id: string; role: string; body: string };

function toThreadMessages(
  items: ApiMessage[],
  stream: { text: string; plan: string | null; running: boolean },
): ThreadMessage[] {
  const likes: ThreadMessageLike[] = items.map((m) => ({
    id: m.id,
    role: m.role === "user" ? "user" : "assistant",
    content: [{ type: "text", text: m.body }],
  }));
  if (stream.running || stream.text || stream.plan) {
    const parts: string[] = [];
    if (stream.plan) parts.push(`**计划：** ${stream.plan}`);
    if (stream.text) parts.push(stream.text);
    likes.push({
      id: "stream-live",
      role: "assistant",
      content: [
        {
          type: "text",
          text: parts.join("\n\n") || "…",
        },
      ],
      status: stream.running
        ? { type: "running" }
        : { type: "complete", reason: "stop" },
    });
  }
  return likes.map((like, i) =>
    fromThreadMessageLike(
      like,
      like.id ?? `msg-${i}`,
      { type: "complete", reason: "stop" },
    ),
  );
}

function MessageBubble(props: {
  role: "user" | "assistant";
  body: string;
  streaming?: boolean;
}) {
  const isUser = props.role === "user";
  return (
    <div
      className={`flex gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <Avatar className="mt-0.5">
        <AvatarFallback
          className={
            isUser
              ? "bg-teal-900 text-teal-50"
              : "bg-stone-800 text-stone-50"
          }
        >
          {isUser ? "你" : "AI"}
        </AvatarFallback>
      </Avatar>
      <div
        className={`max-w-[min(100%,36rem)] rounded-2xl px-3 py-2 text-sm ${
          isUser
            ? "bg-teal-900/90 text-teal-50"
            : "border border-stone-200 bg-white/80 text-stone-800"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{props.body}</p>
        ) : (
          <div className="prose prose-sm prose-stone max-w-none prose-pre:bg-stone-900 prose-pre:text-stone-100 prose-code:before:content-none prose-code:after:content-none">
            <ReactMarkdown rehypePlugins={[rehypeSanitize]}>
              {props.body}
            </ReactMarkdown>
            {props.streaming ? (
              <span className="ml-0.5 inline-block animate-pulse text-stone-400">
                ▍
              </span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

function StudioChatThread(props: {
  projectId: string;
  canEdit?: boolean;
  taskId?: string;
  taskStatus?: string;
  onTaskChanged?: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const qc = useQueryClient();

  const messages = useQuery({
    queryKey: ["messages", props.projectId],
    queryFn: () => api.messagesList(props.projectId),
  });

  const running =
    props.taskStatus === "running" || props.taskStatus === "stopping";

  const { streamText, planText, streamStatus, streamError } = useTaskStream({
    projectId: props.projectId,
    taskId: props.taskId,
    enabled: running && Boolean(props.taskId),
    onTerminal: () => {
      void qc.invalidateQueries({ queryKey: ["messages", props.projectId] });
      props.onTaskChanged?.();
    },
  });

  useQuery({
    queryKey: ["task", props.projectId, "fallback"],
    queryFn: () => api.taskGet(props.projectId),
    enabled: Boolean(running && streamError),
    refetchInterval: running ? 5000 : false,
  });

  const iterate = useMutation({
    mutationFn: async (message: string) => {
      return api.iterateStart(
        props.projectId,
        message,
        newClientRequestId(),
      );
    },
    onSuccess: () => {
      setDraft("");
      void qc.invalidateQueries({ queryKey: ["messages", props.projectId] });
      props.onTaskChanged?.();
    },
    onError: (err) => {
      if (err instanceof ApiClientError) {
        const body = err.body as { error?: { message?: string } } | null;
        setError(body?.error?.message ?? "迭代被拒绝");
        return;
      }
      setError("迭代失败");
    },
  });

  const stop = useMutation({
    mutationFn: () => api.taskStop(props.projectId),
    onSuccess: () => props.onTaskChanged?.(),
  });

  const threadMessages = useMemo(
    () =>
      toThreadMessages(messages.data?.items ?? [], {
        text: streamText,
        plan: planText,
        running,
      }),
    [messages.data?.items, streamText, planText, running],
  );

  const runtime = useExternalStoreRuntime({
    messages: threadMessages,
    isRunning: running,
    isDisabled: !props.canEdit,
    onNew: async (message) => {
      const text = message.content
        .filter((p): p is { type: "text"; text: string } => p.type === "text")
        .map((p) => p.text)
        .join("\n")
        .trim();
      if (!text) return;
      setError(null);
      await iterate.mutateAsync(text);
    },
    onCancel: async () => {
      await stop.mutateAsync();
    },
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <section className="flex h-full min-h-0 flex-col rounded-xl border border-stone-200 bg-white/60">
        <div className="border-b border-stone-200 px-3 py-2 text-xs text-stone-500">
          Chat · {props.projectId}
          {props.taskId ? ` · task ${props.taskId.slice(0, 8)}…` : ""}
          {running ? ` · ${streamStatus ?? props.taskStatus ?? "构建中"}` : ""}
          {streamError ? " · 流断开(兜底轮询)" : ""}
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-3">
          {threadMessages.length ? (
            threadMessages.map((m) => {
              const text = m.content
                .filter(
                  (p): p is { type: "text"; text: string } => p.type === "text",
                )
                .map((p) => p.text)
                .join("\n");
              const streaming =
                m.id === "stream-live" && m.status?.type === "running";
              return (
                <MessageBubble
                  key={m.id}
                  role={m.role === "user" ? "user" : "assistant"}
                  body={text}
                  streaming={streaming}
                />
              );
            })
          ) : (
            <p className="text-sm text-stone-500">
              还没有消息。发送一句改动；构建中不得假装已生效。
            </p>
          )}
        </div>
        {error ? (
          <p className="px-3 text-xs text-red-700">{error}</p>
        ) : null}
        <div className="flex gap-2 border-t border-stone-200 p-3">
          <textarea
            rows={2}
            disabled={!props.canEdit || running}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!props.canEdit || running || !draft.trim() || iterate.isPending)
                  return;
                setError(null);
                iterate.mutate(draft.trim());
              }
            }}
            placeholder={
              props.canEdit ? "改一刀…（Markdown 将由助手渲染）" : "只读：不能改站点"
            }
            className="min-h-16 flex-1 resize-none rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-teal-700/30 focus:ring-2 disabled:opacity-60"
          />
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              size="sm"
              disabled={
                !props.canEdit || running || !draft.trim() || iterate.isPending
              }
              onClick={() => {
                setError(null);
                iterate.mutate(draft.trim());
              }}
            >
              发送
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!running || stop.isPending}
              onClick={() => stop.mutate()}
            >
              停止
            </Button>
          </div>
        </div>
      </section>
    </AssistantRuntimeProvider>
  );
}

export function StudioChat(props: {
  projectId: string;
  canEdit?: boolean;
  taskId?: string;
  taskStatus?: string;
  onTaskChanged?: () => void;
}) {
  return <StudioChatThread {...props} />;
}
