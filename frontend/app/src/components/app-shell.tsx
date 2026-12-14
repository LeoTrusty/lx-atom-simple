"use client";

import Link from "next/link";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(900px_480px_at_0%_-10%,#d9efe9,transparent),#f6f3ee] text-stone-900">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200/80 bg-[#f6f3ee]/90 px-4 py-3 backdrop-blur md:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Atoms
          </Link>
          <Link
            href="/home"
            className="text-sm text-stone-600 underline-offset-2 hover:underline"
          >
            工作台
          </Link>
        </div>
        <div className="text-sm text-stone-500">内测工作区</div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6">{children}</div>
    </div>
  );
}
