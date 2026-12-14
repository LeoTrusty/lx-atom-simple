"use client";

import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

function formatWhen(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function SessionSwitcher(props: { currentProjectId: string }) {
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => api.projectsList(),
  });

  const items = projects.data?.items ?? [];

  return (
    <aside className="flex h-full min-h-0 flex-col rounded-xl border border-stone-200 bg-white/50">
      <div className="border-b border-stone-200 px-3 py-2">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-stone-500">
          会话
        </p>
        <p className="mt-0.5 text-sm text-stone-700">本工作区历史</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {projects.isLoading ? (
          <p className="px-2 py-3 text-sm text-stone-500">加载中…</p>
        ) : items.length === 0 ? (
          <p className="px-2 py-3 text-sm text-stone-500">
            暂无其它会话。从首页再开一条即可。
          </p>
        ) : (
          <ul className="space-y-1">
            {items.map((p) => {
              const active = p.id === props.currentProjectId;
              return (
                <li key={p.id}>
                  <Link
                    href={`/p/${p.id}`}
                    className={`block rounded-lg px-2.5 py-2 transition-colors ${
                      active
                        ? "bg-stone-900 text-stone-50"
                        : "text-stone-800 hover:bg-stone-100"
                    }`}
                  >
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p
                      className={`mt-0.5 flex flex-wrap gap-x-2 text-[11px] ${
                        active ? "text-stone-300" : "text-stone-500"
                      }`}
                    >
                      <span>{formatWhen(p.updatedAt)}</span>
                      <span>{p.previewReady ? "有预览" : "未预览"}</span>
                      <span>{p.liveStatus}</span>
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="border-t border-stone-200 p-2">
        <Link
          href="/"
          className="block rounded-md px-2 py-1.5 text-center text-sm text-teal-900 hover:bg-teal-50"
        >
          + 新会话
        </Link>
      </div>
    </aside>
  );
}
