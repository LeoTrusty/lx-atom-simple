"use client";

import { AppShell } from "@/components/app-shell";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { api, ApiClientError } from "@/api/client";
import { DEFAULT_DESIGN_SKILL_ID } from "@/features/design-skill/catalog";
import { DEFAULT_SITE_LOCALE } from "@/features/site-locale/catalog";
import { GateDialog } from "@/features/gate-dialog/gate-dialog";
import { StudioChat } from "@/features/studio-chat/studio-chat";
import { StudioPreview } from "@/features/studio-preview/studio-preview";
import { SessionSwitcher } from "@/features/studio-session/session-switcher";
import { newClientRequestId } from "@/lib/id";
import { useStudioUiStore } from "@/stores/studio-ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ImperativePanelHandle } from "react-resizable-panels";

const RESTYLE_MESSAGE =
  "请按当前视觉策略整体重做站点视觉与样式，保留信息架构与文案意图，输出完整可预览的多页 HTML。";

function StudioInner() {
  const params = useParams<{ projectId: string }>();
  const projectId = params.projectId;
  const search = useSearchParams();
  const router = useRouter();
  const qc = useQueryClient();
  const gatePhase = useStudioUiStore((s) => s.gatePhase);
  const setGatePhase = useStudioUiStore((s) => s.setGatePhase);
  const sessionRailCollapsed = useStudioUiStore((s) => s.sessionRailCollapsed);
  const setSessionRailCollapsed = useStudioUiStore(
    (s) => s.setSessionRailCollapsed,
  );
  const [intent, setIntent] = useState<"publish" | "update" | "unpublish">(
    "publish",
  );
  const [jobId, setJobId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [skillHint, setSkillHint] = useState<string | null>(null);
  const [localeHint, setLocaleHint] = useState<string | null>(null);
  const sessionPanelRef = useRef<ImperativePanelHandle>(null);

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

  const designSkillId =
    studio.data?.project.designSkillId ?? DEFAULT_DESIGN_SKILL_ID;
  const siteLocale =
    studio.data?.project.siteLocale ?? DEFAULT_SITE_LOCALE;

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

  const skillMut = useMutation({
    mutationFn: (id: string) =>
      api.projectUpdate(projectId, { designSkillId: id }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["studio", projectId] });
      void qc.invalidateQueries({ queryKey: ["projects"] });
      setSkillHint("已换风格 · 发一句或点「用新风格重生」才会生效");
    },
    onError: (err) => {
      if (err instanceof ApiClientError) {
        const body = err.body as { error?: { message?: string } } | null;
        setBanner(body?.error?.message ?? "无法更新视觉策略");
      }
    },
  });

  const localeMut = useMutation({
    mutationFn: (id: string) =>
      api.projectUpdate(projectId, { siteLocale: id }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["studio", projectId] });
      void qc.invalidateQueries({ queryKey: ["projects"] });
      setLocaleHint("已换语言 · 下次生成/改一刀才会按新语言回复与写站");
    },
    onError: (err) => {
      if (err instanceof ApiClientError) {
        const body = err.body as { error?: { message?: string } } | null;
        setBanner(body?.error?.message ?? "无法更新站点语言");
      }
    },
  });

  const restyleMut = useMutation({
    mutationFn: () =>
      api.iterateStart(projectId, RESTYLE_MESSAGE, newClientRequestId()),
    onSuccess: () => {
      setSkillHint(null);
      setLocaleHint(null);
      void qc.invalidateQueries({ queryKey: ["studio", projectId] });
      void qc.invalidateQueries({ queryKey: ["messages", projectId] });
    },
    onError: (err) => {
      if (err instanceof ApiClientError) {
        const body = err.body as { error?: { message?: string } } | null;
        setBanner(body?.error?.message ?? "重生被拒绝");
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

  const canEdit = studio.data?.capabilities.canEdit !== false;
  const canRestyle =
    canEdit &&
    !running &&
    Boolean(studio.data?.preview.revisionId) &&
    !restyleMut.isPending;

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
      canEdit={canEdit}
      taskId={studio.data?.currentTask?.id}
      taskStatus={studio.data?.currentTask?.status}
      designSkillId={designSkillId}
      siteLocale={siteLocale}
      skillHint={skillHint}
      localeHint={localeHint}
      skillBusy={skillMut.isPending}
      localeBusy={localeMut.isPending}
      canRestyle={canRestyle}
      onSelectSkill={(id) => skillMut.mutate(id)}
      onSelectLocale={(id) => {
        if (id === siteLocale) return;
        localeMut.mutate(id);
      }}
      onRestyle={() => restyleMut.mutate()}
      onTaskChanged={() =>
        void qc.invalidateQueries({ queryKey: ["studio", projectId] })
      }
    />
  );

  function toggleSessionRail() {
    const panel = sessionPanelRef.current;
    if (sessionRailCollapsed) {
      panel?.expand(18);
      setSessionRailCollapsed(false);
    } else {
      panel?.collapse();
      setSessionRailCollapsed(true);
    }
  }

  const sessionPane = (
    <SessionSwitcher
      currentProjectId={projectId}
      collapsed={sessionRailCollapsed}
      onToggleCollapsed={toggleSessionRail}
    />
  );

  return (
    <AppShell width="fluid">
      <div className="mb-4">
        <p className="text-sm text-stone-500">
          Studio · {studio.data?.project.name ?? projectId}
        </p>
        <h1 className="font-display text-2xl">Chat + Preview</h1>
      </div>

      {banner ? (
        <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {banner}
        </p>
      ) : null}

      <div className="hidden h-[min(78vh,56rem)] min-h-[32rem] lg:block">
        <ResizablePanelGroup
          direction="horizontal"
          className="h-full w-full gap-0"
        >
          <ResizablePanel
            ref={sessionPanelRef}
            id="studio-session"
            collapsible
            collapsedSize={4}
            defaultSize={4}
            minSize={14}
            maxSize={28}
            onCollapse={() => setSessionRailCollapsed(true)}
            onExpand={() => setSessionRailCollapsed(false)}
            className="min-w-0"
          >
            <div className="h-full min-h-0 pr-1">{sessionPane}</div>
          </ResizablePanel>
          <ResizableHandle withHandle={!sessionRailCollapsed} />
          <ResizablePanel defaultSize={38} minSize={24}>
            <div className="h-full min-h-0 px-1">{chatPane}</div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={58} minSize={28}>
            <div className="h-full min-h-0 pl-1">{previewPane}</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <div className="grid min-h-[70vh] gap-4 lg:hidden">
        <div className={sessionRailCollapsed ? "h-12" : "max-h-56"}>
          {sessionPane}
        </div>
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
