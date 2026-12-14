"use client";

import { api, ApiClientError } from "@/api/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

function emailInitial(email: string): string {
  const local = email.trim().split("@")[0] ?? "";
  const ch = local[0] || email.trim()[0] || "?";
  return ch.toUpperCase();
}

/** Logged-in: avatar + logout menu. Logged-out: login link (marketing) or null (shell). */
export function AccountMenu({
  loggedOut = "login",
}: {
  /** What to show when `me` is 401 / error */
  loggedOut?: "login" | "hidden";
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api.me(),
    retry: false,
  });

  const logout = useMutation({
    mutationFn: () => api.logout(),
    onSuccess: async () => {
      setOpen(false);
      await qc.resetQueries({ queryKey: ["me"] });
      await qc.invalidateQueries({ queryKey: ["projects"] });
      router.push("/");
      router.refresh();
    },
  });

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (me.isLoading) {
    return (
      <span
        className="ml-1 inline-block h-8 w-8 animate-pulse rounded-full bg-stone-200/80"
        aria-hidden
      />
    );
  }

  if (me.isError) {
    if (
      me.error instanceof ApiClientError &&
      me.error.status === 401 &&
      loggedOut === "login"
    ) {
      return (
        <Link
          href="/login"
          className="ml-1 rounded-md border border-stone-300 bg-white/60 px-3 py-1.5 text-sm text-stone-900 transition-colors duration-200 hover:bg-white"
        >
          登录
        </Link>
      );
    }
    if (loggedOut === "login") {
      return (
        <Link
          href="/login"
          className="ml-1 rounded-md border border-stone-300 bg-white/60 px-3 py-1.5 text-sm text-stone-900 transition-colors duration-200 hover:bg-white"
        >
          登录
        </Link>
      );
    }
    return null;
  }

  if (!me.data) return null;

  const email = me.data.email;
  const initial = emailInitial(email);

  return (
    <div ref={rootRef} className="relative ml-1">
      <button
        type="button"
        className={cn(
          "rounded-full outline-none ring-stone-400/40 transition-[box-shadow,transform] duration-200",
          "hover:ring-2 focus-visible:ring-2 active:scale-[0.97]",
          open && "ring-2",
        )}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`账户：${email}`}
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar className="h-8 w-8 border border-stone-300/80 bg-stone-100">
          <AvatarFallback className="bg-teal-800/90 text-[11px] font-semibold text-teal-50">
            {initial}
          </AvatarFallback>
        </Avatar>
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 min-w-[11rem] overflow-hidden rounded-lg border border-stone-200 bg-[#fbf9f6] py-1 shadow-md"
        >
          <p className="truncate border-b border-stone-200/80 px-3 py-2 text-xs text-stone-500">
            {email}
          </p>
          <button
            type="button"
            role="menuitem"
            className="block w-full px-3 py-2 text-left text-sm text-stone-800 transition-colors hover:bg-stone-200/60 disabled:opacity-50"
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
          >
            {logout.isPending ? "退出中…" : "退出登录"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
