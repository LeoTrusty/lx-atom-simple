"use client";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { api, ApiClientError } from "@/api/client";
import { consumeBriefHandoff } from "@/lib/brief-handoff";
import { newClientRequestId } from "@/lib/id";
import { useStudioUiStore } from "@/stores/studio-ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function CreateHomePage() {
  const briefDraft = useStudioUiStore((s) => s.briefDraft);
  const setBriefDraft = useStudioUiStore((s) => s.setBriefDraft);
  const router = useRouter();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    const current = useStudioUiStore.getState().briefDraft;
    if (!current.trim()) {
      const fromStorage = consumeBriefHandoff();
      if (fromStorage) setBriefDraft(fromStorage);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("marketing_arrive_home"));
    }
    titleRef.current?.focus({ preventScroll: true });
  }, [setBriefDraft]);

  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api.me(),
    retry: false,
  });

  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => api.projectsList(),
    enabled: me.isSuccess,
  });

  const createAndGenerate = useMutation({
    mutationFn: async () => {
      const { projectId } = await api.projectCreate(briefDraft);
      await api.generateStart(projectId, briefDraft, newClientRequestId());
      return projectId;
    },
    onSuccess: (projectId) => {
      void qc.invalidateQueries({ queryKey: ["projects"] });
      router.push(`/p/${projectId}`);
    },
    onError: (err) => {
      if (err instanceof ApiClientError) {
        const body = err.body as {
          error?: { message?: string; code?: string };
          clarifyPrompt?: string;
        } | null;
        setError(
          body?.clarifyPrompt ||
            body?.error?.message ||
            "无法生成，请检查登录与 brief。",
        );
        return;
      }
      setError("无法生成，请先登录。");
    },
  });

  return (
    <AppShell>
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-4">
          <p className="text-sm uppercase tracking-[0.2em] text-teal-800/70">
            Home
          </p>
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="font-display text-4xl leading-tight outline-none md:text-5xl"
          >
            用一句话生成可预览的多页站
          </h1>
          <textarea
            className="min-h-36 w-full rounded-lg border border-stone-300 bg-white/70 p-4 text-base outline-none ring-teal-700/30 focus:ring-2"
            placeholder={"给谁…\n提供什么…\n访客下一步…"}
            value={briefDraft}
            onChange={(e) => setBriefDraft(e.target.value)}
            aria-label="创作 brief"
          />
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              disabled={!briefDraft.trim() || createAndGenerate.isPending}
              onClick={() => {
                setError(null);
                if (me.isError) {
                  router.push("/login");
                  return;
                }
                createAndGenerate.mutate();
              }}
            >
              {createAndGenerate.isPending ? "提交中…" : "生成预览"}
            </Button>
            <Button asChild variant="outline">
              <Link href="/login">登录</Link>
            </Button>
          </div>
          {me.data ? (
            <p className="text-xs text-stone-500">已登录：{me.data.email}</p>
          ) : null}
        </section>
        <aside className="rounded-xl border border-dashed border-stone-300 bg-white/40 p-5 text-sm text-stone-600">
          <p className="font-medium text-stone-800">项目列表</p>
          {projects.isLoading ? (
            <p className="mt-2">加载中…</p>
          ) : projects.data?.items.length ? (
            <ul className="mt-3 space-y-2">
              {projects.data.items.map((p) => (
                <li key={p.id}>
                  <Link
                    className="text-teal-900 underline-offset-2 hover:underline"
                    href={`/p/${p.id}`}
                  >
                    {p.name}
                  </Link>
                  <span className="ml-2 text-xs text-stone-400">
                    {p.liveStatus}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">空态：中央 brief。登录后显示本工作区项目。</p>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
