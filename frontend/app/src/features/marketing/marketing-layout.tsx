import Link from "next/link";

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f6f3ee] text-stone-900">
      <header className="sticky top-0 z-20 border-b border-stone-200/70 bg-[#f6f3ee]/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-6">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Atoms
          </Link>
          <nav className="flex items-center gap-4 text-sm text-stone-600">
            <a
              href="https://typeui.sh/design-skills"
              target="_blank"
              rel="noreferrer"
              className="hover:text-stone-900"
            >
              全部案例
            </a>
            <Link href="/about" className="hover:text-stone-900">
              关于
            </Link>
            <Link href="/p" className="hover:text-stone-900">
              工作台
            </Link>
            <Link href="/#create" className="hover:text-stone-900">
              开始创作
            </Link>
            <Link
              href="/login"
              className="rounded-md border border-stone-300 bg-white/60 px-3 py-1.5 text-stone-900 hover:bg-white"
            >
              登录
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-stone-200/80">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-stone-500 md:px-6">
          <p>Atoms — 说话 → 预览站 → 发布</p>
          <div className="flex gap-4">
            <Link href="/about" className="hover:text-stone-800">
              关于我们
            </Link>
            <Link href="/" className="hover:text-stone-800">
              开始创作
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
