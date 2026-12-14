"use client";

import { AppShell } from "@/components/app-shell";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { api, ApiClientError } from "@/api/client";
import { GateDialog } from "@/features/gate-dialog/gate-dialog";
import { StudioChat } from "@/features/studio-chat/studio-chat";
import { StudioPreview } from "@/features/studio-preview/studio-preview";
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

  const previewPane = (
    <StudioPreview
      previewSrc={previewSrc}
      previewStatus={studio.data?.preview.status}
      liveStatus={studio.data?.live.status}
      publicUrl={studio.data?.live.publicUrl}
      hasUnpublishedChanges={studio.data?.live.hasUnpublishedChanges}
      running={running}
      canPublish={studio.data?.capabilities.canPublish}
      gateBusy={gatePhase === "reconciling"}
      onPublish={() =>
        openGate(
          studio.data?.live.status === "public" ? "update" : "publish",
        )
      }
      onUnpublish={() => openGate("unpublish")}
    />
  );

  const chatPane = (
    <StudioChat
      projectId={projectId}
      canEdit={studio.data?.capabilities.canEdit !== false}
      taskId={studio.data?.currentTask?.id}
      taskStatus={studio.data?.currentTask?.status}
      onTaskChanged={() =>
        void qc.invalidateQueries({ queryKey: ["studio", projectId] })
      }
    />
  );

  return (
    <AppShell width="fluid">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-stone-500">
            Studio · {studio.data?.project.name ?? projectId}
          </p>
          <h1 className="font-display text-2xl">Chat + Preview</h1>
        </div>
      </div>

      {banner ? (
        <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {banner}
        </p>
      ) : null}

      {/* 桌面：可拖分栏；窄屏：纵向叠放 */}
      <div className="hidden h-[min(78vh,56rem)] min-h-[32rem] lg:block">
        <ResizablePanelGroup
          direction="horizontal"
          className="h-full w-full gap-0"
        >
          <ResizablePanel defaultSize={42} minSize={28}>
            <div className="h-full min-h-0 pr-1">{chatPane}</div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={58} minSize={32}>
            <div className="h-full min-h-0 pl-1">{previewPane}</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <div className="grid min-h-[70vh] gap-4 lg:hidden">
        {chatPane}
        {previewPane}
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
