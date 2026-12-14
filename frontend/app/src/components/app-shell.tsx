"use client";

import { AccountMenu } from "@/features/auth/account-menu";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function AppShell({
  children,
  width = "constrained",
}: {
  children: React.ReactNode;
  /** Studio 用 fluid 破 max-w-6xl；工作台中转等保持 constrained */
  width?: "constrained" | "fluid";
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(900px_480px_at_0%_-10%,#d9efe9,transparent),#f6f3ee] text-stone-900">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200/80 bg-[#f6f3ee]/90 px-4 py-3 backdrop-blur md:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Atoms
          </Link>
          <Link
            href="/p"
            className="text-sm text-stone-600 underline-offset-2 hover:underline"
          >
            工作台
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-stone-500 sm:inline">
            内测工作区
          </span>
          <AccountMenu loggedOut="login" />
        </div>
      </header>
      <div
        className={cn(
          "w-full px-4 py-6 md:px-6",
          width === "constrained" ? "mx-auto max-w-6xl" : "mx-auto max-w-[100vw]",
        )}
      >
        {children}
      </div>
    </div>
  );
}
