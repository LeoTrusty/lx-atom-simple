"use client";

import { api, ApiClientError } from "@/api/client";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { NewSessionForm } from "@/features/studio-session/new-session-dialog";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * 工作台入口：自动进入本工作区最近一条会话详情；
 * 未登录 → /login；空列表 → 内联新会话表单。
 */
export default function WorkbenchEntryPage() {
  const router = useRouter();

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

  const loading =
    me.isLoading || (me.isSuccess && (projects.isLoading || projects.isFetching));
  const empty =
    me.isSuccess && projects.isSuccess && projects.data.items.length === 0;

  useEffect(() => {
    if (me.isError) {
      if (me.error instanceof ApiClientError && me.error.status === 401) {
        router.replace("/login?next=/p");
      }
      return;
    }
    if (!me.isSuccess || !projects.isSuccess) return;
    const first = projects.data.items[0];
    if (first) {
      router.replace(`/p/${first.id}`);
    }
  }, [me.isError, me.isSuccess, me.error, projects.isSuccess, projects.data, router]);

  if (empty) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-xl py-6 md:py-10">
          <NewSessionForm
            dismissLabel="返回"
            onDismiss={() => router.push("/")}
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
        {loading ? (
          <>
            <span
              className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-stone-800"
              aria-hidden
            />
            <p className="font-display text-2xl text-stone-900">工作台</p>
            <p className="text-sm text-stone-600" role="status" aria-live="polite">
              正在打开最近会话…
            </p>
          </>
        ) : me.isError ? (
          <>
            <p className="font-display text-2xl text-stone-900">工作台</p>
            <p className="text-sm text-stone-600">需要登录后进入工作台。</p>
            <Button asChild>
              <Link href="/login?next=/p">去登录</Link>
            </Button>
          </>
        ) : (
          <>
            <span
              className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-stone-800"
              aria-hidden
            />
            <p className="font-display text-2xl text-stone-900">工作台</p>
            <p className="text-sm text-stone-600" role="status">
              正在跳转…
            </p>
          </>
        )}
      </div>
    </AppShell>
  );
}
