import { MarketingLayout } from "@/features/marketing/marketing-layout";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "关于我们 — Atoms",
  description: "Atoms 是什么：用自然语言生成可预览、可发布的多页站。",
};

export default function AboutPage() {
  return (
    <MarketingLayout>
      <article className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <p className="text-sm uppercase tracking-[0.2em] text-teal-900/70">
          About
        </p>
        <h1 className="mt-3 font-display text-4xl text-stone-900">关于我们</h1>
        <div className="mt-8 space-y-4 text-base leading-relaxed text-stone-700">
          <p>
            Atoms 帮你把一句话 brief 变成可预览的多页站，再在确认后发布。我们把「说清楚给谁、提供什么、访客下一步」当作创作入口。
          </p>
          <p>
            公开首页只做品牌与进入工作台的交接；生成、登录与项目仍在既有创作流程里，不在营销页调用生成接口。
          </p>
          <p>
            本期没有新闻动态或模板市场——未做的入口不会出现在顶栏或页脚。
          </p>
        </div>
        <p className="mt-10 text-sm text-stone-500">
          <Link href="/" className="underline-offset-2 hover:underline">
            返回首页
          </Link>
          {" · "}
          <Link href="/home" className="underline-offset-2 hover:underline">
            进入工作台
          </Link>
        </p>
      </article>
    </MarketingLayout>
  );
}
