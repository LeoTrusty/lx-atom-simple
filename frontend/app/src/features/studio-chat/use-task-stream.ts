"use client";

import { taskEventsUrl } from "@/api/client";
import { useEffect, useRef, useState } from "react";

const TERMINAL = new Set(["succeeded", "failed", "rejected", "idle"]);

/**
 * Subscribe to per-task SSE (AI SDK UI Message Stream over Redis Stream).
 * credentials: include — cookie session. Reconnects with Last-Event-ID.
 */
export function useTaskStream(opts: {
  projectId: string;
  taskId?: string;
  enabled: boolean;
  onTerminal?: (status: string) => void;
}) {
  const [streamText, setStreamText] = useState("");
  const [planText, setPlanText] = useState<string | null>(null);
  const [streamStatus, setStreamStatus] = useState<string | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const onTerminalRef = useRef(opts.onTerminal);
  onTerminalRef.current = opts.onTerminal;
  const lastEventIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!opts.enabled || !opts.taskId) {
      setStreamText("");
      setPlanText(null);
      setStreamStatus(null);
      setStreamError(null);
      lastEventIdRef.current = undefined;
      return;
    }

    const ac = new AbortController();
    let cancelled = false;

    setStreamText("");
    setPlanText(null);
    setStreamStatus("running");
    setStreamError(null);

    (async () => {
      try {
        const headers: Record<string, string> = {
          Accept: "text/event-stream",
        };
        if (lastEventIdRef.current) {
          headers["Last-Event-ID"] = lastEventIdRef.current;
        }

        const res = await fetch(
          taskEventsUrl(opts.projectId, opts.taskId!),
          {
            credentials: "include",
            headers,
            signal: ac.signal,
          },
        );
        if (!res.ok || !res.body) {
          throw new Error(`SSE ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (!cancelled) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split("\n");
          buffer = parts.pop() ?? "";

          for (const line of parts) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const raw = trimmed.slice(5).trim();
            if (!raw || raw === "[DONE]") continue;
            let payload: Record<string, unknown>;
            try {
              payload = JSON.parse(raw) as Record<string, unknown>;
            } catch {
              continue;
            }
            const type = String(payload.type ?? "");
            if (type === "data-stream-id") {
              const data = payload.data as { id?: string } | undefined;
              if (data?.id) lastEventIdRef.current = data.id;
            } else if (type === "text-delta" && typeof payload.delta === "string") {
              setStreamText((t) => t + payload.delta);
            } else if (type === "data-plan") {
              const data = payload.data as { text?: string } | undefined;
              if (data?.text) setPlanText(data.text);
            } else if (type === "data-task-status") {
              const data = payload.data as { status?: string } | undefined;
              if (data?.status) {
                setStreamStatus(data.status);
                if (TERMINAL.has(data.status)) {
                  onTerminalRef.current?.(data.status);
                }
              }
            } else if (type === "error") {
              const msg =
                typeof payload.errorText === "string"
                  ? payload.errorText
                  : "stream error";
              setStreamError(msg);
            }
          }
        }
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setStreamError(err instanceof Error ? err.message : String(err));
        onTerminalRef.current?.("failed");
      }
    })();

    return () => {
      cancelled = true;
      ac.abort();
    };
  }, [opts.enabled, opts.projectId, opts.taskId]);

  return { streamText, planText, streamStatus, streamError };
}
