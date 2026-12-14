"use client";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { api, ApiClientError } from "@/api/client";
import { GateDialog } from "@/features/gate-dialog/gate-dialog";
import { StudioChat } from "@/features/studio-chat/studio-chat";
import { newClientRequestId } from "@/lib/id";
import { useStudioUiStore } from "@/stores/studio-ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

function StudioInner() {
  const params = useParams<{ projectId: string }>();
  const projectId = params.projectId;
  const search = useSearchParams();
  const router = useRouter();
  const qc = useQueryClient();
  const viewport = useStudioUiStore((s) => s.previewViewport);
  const setViewport = useStudioUiStore((s) => s.setPreviewViewport);
  const gatePhase = useStudioUiStore((s) => s.gatePhase);
  const setGatePhase = useStudioUiStore((s) => s.setGatePhase);
  const [intent, setIntent] = useState<"publish" | "update" | "unpublish">(
    "publish",
  );
  const [jobId, setJobId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const studio = useQuery({
    queryKey: ["studio", projectId],
    queryFn: () => api.studioBootstrap(projectId),
    // SSE 主路径；仅在流未挂上时用短轮询兜底相位
    refetchInterval: (q) => {
      const status = q.state.data?.currentTask?.status;
      return status === "running" || status === "stopping" ? 12000 : false;
    },
  });

  const gateFromUrl = search.get("gate");
  useEffect(() => {
    if (
      gateFromUrl === "publish" ||
      gateFromUrl === "update" ||
      gateFromUrl === "unpublish"
    ) {
      setIntent(gateFromUrl);
      setGatePhase("confirming");
    }
  }, [gateFromUrl, setGatePhase]);

  const running =
    studio.data?.currentTask?.status === "running" ||
    studio.data?.currentTask?.status === "stopping";

  const previewSrc = useMemo(() => {
    return studio.data?.preview.previewUrl ?? null;
  }, [studio.data?.preview.previewUrl]);

  const publishMut = useMutation({
    mutationFn: async () => {
      const id = newClientRequestId();
      const res = await api.publishStart(projectId, intent, id);
      return res.jobId;
    },
    onSuccess: (id) => {
      setJobId(id);
      setGatePhase("reconciling");
    },
    onError: (err) => {
      setGatePhase("idle");
      if (err instanceof ApiClientError) {
        const body = err.body as { error?: { message?: string } } | null;
        setBanner(body?.error?.message ?? "发布失败");
      }
    },
  });

  useEffect(() => {
    if (gatePhase !== "reconciling" || !jobId) return;
    let cancelled = false;
    const tick = async () => {
      try {
        const job = await api.publishJobGet(projectId, jobId);
        if (cancelled) return;
        if (job.status === "succeeded" || job.status === "failed") {
          setGatePhase("idle");
          setJobId(null);
          router.replace(`/p/${projectId}`);
          void qc.invalidateQueries({ queryKey: ["studio", projectId] });
          if (job.status === "failed") {
            setBanner(job.error ?? "发布失败；公网保持原状");
          }
          return;
        }
      } catch {
        /* keep reconciling */
      }
      if (!cancelled) window.setTimeout(tick, 1000);
    };
    void tick();
    return () => {
      cancelled = true;
    };
  }, [gatePhase, jobId, projectId, qc, router, setGatePhase]);

  function openGate(next: "publish" | "update" | "unpublish") {
    setIntent(next);
    setGatePhase("confirming");
    router.replace(`/p/${projectId}?gate=${next}`);
  }

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-stone-500">
            Studio · {studio.data?.project.name ?? projectId}
          </p>
          <h1 className="font-display text-2xl">Chat + Preview</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={viewport === "desktop" ? "default" : "outline"}
            onClick={() => setViewport("desktop")}
          >
            桌面预览
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewport === "narrow" ? "default" : "outline"}
            onClick={() => setViewport("narrow")}
          >
            窄屏预览
          </Button>
        </div>
      </div>

      {banner ? (
        <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {banner}
        </p>
      ) : null}

      <div className="grid min-h-[70vh] gap-4 lg:grid-cols-2">
        <StudioChat
          projectId={projectId}
          canEdit={studio.data?.capabilities.canEdit !== false}
          taskId={studio.data?.currentTask?.id}
          taskStatus={studio.data?.currentTask?.status}
          onTaskChanged={() =>
            void qc.invalidateQueries({ queryKey: ["studio", projectId] })
          }
        />

        <section className="flex flex-col rounded-xl border border-stone-200 bg-stone-100/80">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-3 py-2 text-xs text-stone-500">
            <span>
              预览（非已发布）
              {studio.data?.live.status === "public"
                ? ` · live ${studio.data.live.publicUrl ?? ""}`
                : " · 未上线"}
              {studio.data?.live.hasUnpublishedChanges
                ? " · 有未上线更改"
                : ""}
            </span>
            <div className="flex gap-2">
              {studio.data?.capabilities.canPublish ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={
                      gatePhase === "reconciling" ||
                      studio.data.preview.status !== "ready"
                    }
                    onClick={() =>
                      openGate(
                        studio.data?.live.status === "public"
                          ? "update"
                          : "publish",
                      )
                    }
                  >
                    {studio.data?.live.status === "public"
                      ? "更新公网"
                      : "Publish"}
                  </Button>
                  {studio.data?.live.status === "public" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={gatePhase === "reconciling"}
                      onClick={() => openGate("unpublish")}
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
          {running ? (
            <div className="bg-amber-100/80 px-3 py-2 text-xs text-amber-950">
              构建尚未完成 · 本次改动未生效
            </div>
          ) : null}
          <div className="flex flex-1 items-start justify-center p-3">
            {previewSrc ? (
              <iframe
                title="预览，非已发布"
                src={previewSrc}
                sandbox="allow-scripts allow-forms allow-same-origin"
                className={`min-h-[28rem] rounded-md border border-stone-300 bg-white shadow-sm transition-[width] ${
                  viewport === "narrow" ? "w-[390px] max-w-full" : "w-full"
                }`}
              />
            ) : (
              <div className="flex min-h-[28rem] w-full items-center justify-center rounded-md border border-dashed border-stone-300 bg-white/60 text-sm text-stone-500">
                尚无成功预览
              </div>
            )}
          </div>
        </section>
      </div>

      <GateDialog
        open={gatePhase === "confirming" || gatePhase === "submitting"}
        intent={intent}
        busy={gatePhase === "submitting" || publishMut.isPending}
        onCancel={() => {
          setGatePhase("idle");
          router.replace(`/p/${projectId}`);
        }}
        onConfirm={() => {
          setGatePhase("submitting");
          publishMut.mutate();
        }}
      />
    </AppShell>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<main className="p-8 text-sm">加载 Studio…</main>}>
      <StudioInner />
    </Suspense>
  );
}
