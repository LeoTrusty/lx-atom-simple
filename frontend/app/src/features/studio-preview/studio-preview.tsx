"use client";

import { Button } from "@/components/ui/button";
import { useStudioUiStore } from "@/stores/studio-ui";
import { useEffect, useState } from "react";

type Pane = "preview" | "code";

export function StudioPreview(props: {
  previewSrc: string | null;
  previewStatus?: string;
  liveStatus?: string;
  publicUrl?: string | null;
  hasUnpublishedChanges?: boolean;
  running?: boolean;
  canPublish?: boolean;
  gateBusy?: boolean;
  onPublish?: () => void;
  onUnpublish?: () => void;
}) {
  const viewport = useStudioUiStore((s) => s.previewViewport);
  const setViewport = useStudioUiStore((s) => s.setPreviewViewport);
  const [pane, setPane] = useState<Pane>("preview");
  const [codeText, setCodeText] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeLoading, setCodeLoading] = useState(false);

  useEffect(() => {
    if (pane !== "code" || !props.previewSrc) {
      return;
    }
    const ac = new AbortController();
    setCodeLoading(true);
    setCodeError(null);
    void (async () => {
      try {
        const res = await fetch(props.previewSrc!, {
          credentials: "include",
          signal: ac.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const text = await res.text();
        if (!ac.signal.aborted) {
          setCodeText(text);
        }
      } catch (err) {
        if (ac.signal.aborted) return;
        setCodeText(null);
        setCodeError(err instanceof Error ? err.message : "无法加载源码");
      } finally {
        if (!ac.signal.aborted) setCodeLoading(false);
      }
    })();
    return () => ac.abort();
  }, [pane, props.previewSrc]);

  return (
    <section className="flex h-full min-h-0 flex-col rounded-xl border border-stone-200 bg-stone-100/80">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-3 py-2 text-xs text-stone-500">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-w-0 flex-wrap items-center gap-x-1">
            <span>预览（非已发布）</span>
            {props.liveStatus === "public" ? (
              <>
                <span aria-hidden>·</span>
                <span>live</span>
                {props.publicUrl ? (
                  <a
                    href={props.publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="max-w-[min(100%,28rem)] truncate font-medium text-teal-900 underline-offset-2 hover:underline"
                    title={props.publicUrl}
                  >
                    {props.publicUrl}
                  </a>
                ) : null}
              </>
            ) : (
              <span>· 未上线</span>
            )}
            {props.hasUnpublishedChanges ? (
              <span>· 有未上线更改</span>
            ) : null}
          </span>
          <div className="flex rounded-md border border-stone-300 bg-white/80 p-0.5">
            <button
              type="button"
              className={`rounded px-2 py-1 text-xs ${
                pane === "preview"
                  ? "bg-stone-900 text-stone-50"
                  : "text-stone-600"
              }`}
              onClick={() => setPane("preview")}
            >
              网页
            </button>
            <button
              type="button"
              className={`rounded px-2 py-1 text-xs ${
                pane === "code"
                  ? "bg-stone-900 text-stone-50"
                  : "text-stone-600"
              }`}
              onClick={() => setPane("code")}
            >
              源码
            </button>
          </div>
          {pane === "preview" ? (
            <div className="flex gap-1">
              <Button
                type="button"
                size="sm"
                variant={viewport === "desktop" ? "default" : "outline"}
                onClick={() => setViewport("desktop")}
              >
                桌面
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewport === "narrow" ? "default" : "outline"}
                onClick={() => setViewport("narrow")}
              >
                窄屏
              </Button>
            </div>
          ) : null}
        </div>
        <div className="flex gap-2">
          {props.canPublish ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={
                  props.gateBusy || props.previewStatus !== "ready"
                }
                onClick={props.onPublish}
              >
                {props.liveStatus === "public" ? "更新公网" : "Publish"}
              </Button>
              {props.liveStatus === "public" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={props.gateBusy}
                  onClick={props.onUnpublish}
                >
                  取消公开
                </Button>
              ) : null}
            </>
          ) : (
            <span>发布条（仅 Owner）</span>
          )}
        </div>
      </div>
      {props.running ? (
        <div className="bg-amber-100/80 px-3 py-2 text-xs text-amber-950">
          构建尚未完成 · 本次改动未生效
        </div>
      ) : null}
      <div className="flex min-h-0 flex-1 items-stretch justify-center overflow-hidden p-3">
        {!props.previewSrc ? (
          <div className="flex min-h-[28rem] w-full items-center justify-center rounded-md border border-dashed border-stone-300 bg-white/60 text-sm text-stone-500">
            尚无成功预览
          </div>
        ) : pane === "preview" ? (
          <iframe
            title="预览，非已发布"
            src={props.previewSrc}
            sandbox="allow-scripts allow-forms allow-same-origin"
            className={`min-h-[28rem] h-full rounded-md border border-stone-300 bg-white shadow-sm transition-[width] ${
              viewport === "narrow" ? "w-[390px] max-w-full" : "w-full"
            }`}
          />
        ) : (
          <div className="flex min-h-[28rem] w-full flex-col overflow-hidden rounded-md border border-stone-300 bg-stone-950 text-stone-100 shadow-sm">
            <div className="border-b border-stone-800 px-3 py-1.5 text-[10px] uppercase tracking-wide text-stone-400">
              index.html · 只读
            </div>
            {codeLoading ? (
              <p className="p-3 text-sm text-stone-400">加载源码…</p>
            ) : codeError ? (
              <p className="p-3 text-sm text-amber-300">源码加载失败：{codeError}</p>
            ) : (
              <pre className="min-h-0 flex-1 overflow-auto p-3 text-xs leading-relaxed">
                <code>{codeText ?? ""}</code>
              </pre>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
