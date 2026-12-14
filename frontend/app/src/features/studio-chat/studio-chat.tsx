"use client";

import { api, ApiClientError } from "@/api/client";
import { Button } from "@/components/ui/button";
import { newClientRequestId } from "@/lib/id";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTaskStream } from "./use-task-stream";

export function StudioChat(props: {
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

  // SSE 失败时用 taskGet 兜底相位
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

  return (
    <section className="flex h-full min-h-[28rem] flex-col rounded-xl border border-stone-200 bg-white/60">
      <div className="border-b border-stone-200 px-3 py-2 text-xs text-stone-500">
        Chat · {props.projectId}
        {props.taskId ? ` · task ${props.taskId.slice(0, 8)}…` : ""}
        {running ? ` · ${streamStatus ?? props.taskStatus ?? "构建中"}` : ""}
        {streamError ? " · 流断开(兜底轮询)" : ""}
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {messages.data?.items.length ? (
          messages.data.items.map((m) => (
            <div
              key={m.id}
              className={`rounded-lg px-3 py-2 text-sm ${
                m.role === "user"
                  ? "bg-teal-900/90 text-teal-50"
                  : "bg-white/70 text-stone-800"
              }`}
            >
              {m.body}
            </div>
          ))
        ) : (
          <p className="text-sm text-stone-500">
            还没有消息。发送一句改动；构建中不得假装已生效。
          </p>
        )}
        {planText ? (
          <div className="rounded-lg border border-dashed border-teal-700/30 bg-teal-50/50 px-3 py-2 text-xs text-teal-950">
            计划：{planText}
          </div>
        ) : null}
        {streamText ? (
          <div
            className="rounded-lg bg-white/70 px-3 py-2 text-sm text-stone-800"
            aria-live="polite"
          >
            {streamText}
            {running ? (
              <span className="ml-1 inline-block animate-pulse text-stone-400">
                ▍
              </span>
            ) : null}
          </div>
        ) : null}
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
          placeholder={
            props.canEdit ? "改一刀…" : "只读：不能改站点"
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
  );
}
