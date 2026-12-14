"use client";

import { api } from "@/api/client";
import { Button } from "@/components/ui/button";
import { NewSessionDialog } from "@/features/studio-session/new-session-dialog";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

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

export function SessionSwitcher(props: {
  currentProjectId: string;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
}) {
  const [newOpen, setNewOpen] = useState(false);
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => api.projectsList(),
  });

  const items = projects.data?.items ?? [];

  const dialog = (
    <NewSessionDialog open={newOpen} onOpenChange={setNewOpen} />
  );

  if (props.collapsed) {
    return (
      <>
        <aside className="flex h-full min-h-0 w-full flex-col items-center rounded-xl border border-stone-200 bg-white/50 py-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 w-8 px-0"
            title="展开会话历史"
            aria-label="展开会话历史"
            onClick={props.onToggleCollapsed}
          >
            »
          </Button>
          <div className="mt-3 flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto px-1">
            {items.slice(0, 12).map((p) => {
              const active = p.id === props.currentProjectId;
              const label = (p.name.trim()[0] || "?").toUpperCase();
              return (
                <Link
                  key={p.id}
                  href={`/p/${p.id}`}
                  title={p.name}
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-medium ${
                    active
                      ? "bg-stone-900 text-stone-50"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
          <button
            type="button"
            title="新会话"
            aria-label="新会话"
            onClick={() => setNewOpen(true)}
            className="mt-2 flex h-8 w-8 items-center justify-center rounded-md text-lg text-teal-900 hover:bg-teal-50"
          >
            +
          </button>
        </aside>
        {dialog}
      </>
    );
  }

  return (
    <>
      <aside className="flex h-full min-h-0 flex-col rounded-xl border border-stone-200 bg-white/50">
        <div className="flex items-start justify-between gap-2 border-b border-stone-200 px-3 py-2">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-stone-500">
              会话
            </p>
            <p className="mt-0.5 text-sm text-stone-700">本工作区历史</p>
          </div>
          {props.onToggleCollapsed ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 shrink-0 px-2 text-xs"
              title="收起会话历史"
              aria-label="收起会话历史"
              onClick={props.onToggleCollapsed}
            >
              «
            </Button>
          ) : null}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {projects.isLoading ? (
            <p className="px-2 py-3 text-sm text-stone-500">加载中…</p>
          ) : items.length === 0 ? (
            <p className="px-2 py-3 text-sm text-stone-500">
              暂无其它会话。点下方新建一条即可。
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
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="block w-full rounded-md px-2 py-1.5 text-center text-sm text-teal-900 hover:bg-teal-50"
          >
            + 新会话
          </button>
        </div>
      </aside>
      {dialog}
    </>
  );
}
