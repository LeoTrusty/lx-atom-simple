"use client";

import { Suspense, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { api } from "@/api/client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginInner() {
  const [email, setEmail] = useState("");
  const [stubUrl, setStubUrl] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const search = useSearchParams();
  const router = useRouter();
  const token = search.get("token");
  const nextPath = safeNextPath(search.get("next"));

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      setPending(true);
      try {
        await api.consumeMagicLink(token);
        if (!cancelled) router.replace(nextPath);
      } catch {
        if (!cancelled) setError("魔法链无效或已过期，请重发。");
      } finally {
        if (!cancelled) setPending(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, router, nextPath]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const res = await api.startMagicLink(email);
      setStubUrl(res.stubUrl ?? null);
    } catch {
      setError("暂时无法发起登录，请确认后端已启动。");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(800px_400px_at_50%_0%,#cceee6,transparent),#f6f3ee] px-4">
      <motion.form
        onSubmit={onSubmit}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-5 rounded-2xl border border-stone-200 bg-white/80 p-8 shadow-sm backdrop-blur"
      >
        <div>
          <p className="text-sm text-teal-800/70">Atoms</p>
          <h1 className="font-display mt-1 text-3xl">魔法链登录</h1>
          <p className="mt-2 text-sm text-stone-500">
            内测不发邮件：链接会显示在下方。
          </p>
        </div>
        <label className="block space-y-2 text-sm">
          <span>邮箱</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-stone-300 px-3 py-2 outline-none ring-teal-700/30 focus:ring-2"
            placeholder="you@example.com"
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {stubUrl ? (
          <p className="break-all rounded-md bg-stone-100 p-3 text-xs text-stone-700">
            stub:{" "}
            <a
              className="text-teal-800 underline"
              href={withNextParam(stubUrl, nextPath)}
            >
              {withNextParam(stubUrl, nextPath)}
            </a>
          </p>
        ) : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "处理中…" : "发送魔法链"}
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">返回</Link>
          </Button>
        </div>
      </motion.form>
    </main>
  );
}

/** Only allow same-origin relative paths (open-redirect safe). */
function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

function withNextParam(stubUrl: string, next: string): string {
  if (!next || next === "/") return stubUrl;
  try {
    const u = new URL(stubUrl, "http://localhost");
    u.searchParams.set("next", next);
    return u.pathname + u.search;
  } catch {
    return stubUrl;
  }
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="p-8 text-sm">加载登录…</main>}>
      <LoginInner />
    </Suspense>
  );
}
