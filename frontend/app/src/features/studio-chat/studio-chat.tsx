"use client";

import { api, ApiClientError } from "@/api/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DesignSkillChip,
  DesignSkillPicker,
} from "@/features/design-skill/design-skill-picker";
import { DEFAULT_DESIGN_SKILL_ID } from "@/features/design-skill/catalog";
import { DEFAULT_SITE_LOCALE } from "@/features/site-locale/catalog";
import { SiteLocaleSelect } from "@/features/site-locale/site-locale-select";
import { newClientRequestId } from "@/lib/id";
import {
  AssistantRuntimeProvider,
  fromThreadMessageLike,
  type ThreadMessage,
  type ThreadMessageLike,
  useExternalStoreRuntime,
} from "@assistant-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import { useTaskStream } from "./use-task-stream";
import { cn } from "@/lib/utils";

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
  designSkillId?: string;
  siteLocale?: string;
  skillHint?: string | null;
  localeHint?: string | null;
  skillBusy?: boolean;
  localeBusy?: boolean;
  canRestyle?: boolean;
  onSelectSkill?: (id: string) => void;
  onSelectLocale?: (id: string) => void;
  onRestyle?: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const qc = useQueryClient();
  const skillId = props.designSkillId ?? DEFAULT_DESIGN_SKILL_ID;
  const localeId = props.siteLocale ?? DEFAULT_SITE_LOCALE;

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
        <div className="border-t border-stone-200 p-3">
          <div className="overflow-hidden rounded-xl border border-stone-300 bg-white">
            <textarea
              rows={5}
              disabled={!props.canEdit || running}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (
                    !props.canEdit ||
                    running ||
                    !draft.trim() ||
                    iterate.isPending
                  )
                    return;
                  setError(null);
                  iterate.mutate(draft.trim());
                }
              }}
              placeholder={
                props.canEdit
                  ? "改一刀…（Markdown 将由助手渲染）"
                  : "只读：不能改站点"
              }
              className="min-h-28 w-full resize-none border-0 bg-transparent px-3 pt-3 pb-2 text-sm outline-none ring-0 focus:ring-0 disabled:opacity-60"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 px-2 py-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <DesignSkillChip
                  value={skillId}
                  compact
                  disabled={
                    !props.canEdit ||
                    running ||
                    props.skillBusy ||
                    !props.onSelectSkill
                  }
                  onOpen={() => setPickerOpen(true)}
                  hint={props.skillHint}
                />
                <SiteLocaleSelect
                  value={localeId}
                  compact
                  disabled={
                    !props.canEdit ||
                    running ||
                    props.localeBusy ||
                    !props.onSelectLocale
                  }
                  onChange={(id) => props.onSelectLocale?.(id)}
                />
                {props.localeHint ? (
                  <span className="text-xs text-amber-800">
                    {props.localeHint}
                  </span>
                ) : null}
                {props.skillHint && props.onRestyle ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={!props.canRestyle}
                    onClick={() => props.onRestyle?.()}
                  >
                    用新风格重生
                  </Button>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                {running ? (
                  <button
                    type="button"
                    aria-label="停止生成"
                    title="停止"
                    disabled={stop.isPending}
                    onClick={() => stop.mutate()}
                    className={cn(
                      "inline-flex size-8 shrink-0 items-center justify-center rounded-full",
                      "bg-stone-900 text-stone-50 transition-colors",
                      "hover:bg-stone-800 focus-visible:outline-none",
                      "focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2",
                      "disabled:pointer-events-none disabled:opacity-50",
                    )}
                  >
                    <span
                      aria-hidden
                      className="block size-2.5 rounded-[2px] bg-current"
                    />
                  </button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    disabled={
                      !props.canEdit || !draft.trim() || iterate.isPending
                    }
                    onClick={() => {
                      setError(null);
                      iterate.mutate(draft.trim());
                    }}
                  >
                    {iterate.isPending ? (
                      <>
                        <Loader2
                          className="size-3.5 animate-spin"
                          aria-hidden
                        />
                        发送中
                      </>
                    ) : (
                      "发送"
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
          <DesignSkillPicker
            open={pickerOpen}
            onOpenChange={setPickerOpen}
            value={skillId}
            disabled={!props.canEdit || running}
            onSelect={(id) => {
              if (id === skillId) return;
              props.onSelectSkill?.(id);
            }}
          />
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
  designSkillId?: string;
  siteLocale?: string;
  skillHint?: string | null;
  localeHint?: string | null;
  skillBusy?: boolean;
  localeBusy?: boolean;
  canRestyle?: boolean;
  onSelectSkill?: (id: string) => void;
  onSelectLocale?: (id: string) => void;
  onRestyle?: () => void;
}) {
  return <StudioChatThread {...props} />;
}
