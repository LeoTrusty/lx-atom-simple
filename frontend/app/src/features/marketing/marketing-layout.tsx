import Link from "next/link";
import { MarketingHeader } from "./marketing-header";

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f6f3ee] text-stone-900">
      <MarketingHeader />
      <main>{children}</main>
      <footer className="border-t border-stone-200/80">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-stone-500 md:px-6">
          <p>Atoms — 说话 → 预览站 → 发布</p>
          <div className="flex gap-4">
            <Link href="/about" className="hover:text-stone-800">
              关于我们
            </Link>
            <Link href="/#create" className="hover:text-stone-800">
              开始创作
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
