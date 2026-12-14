import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { HeroPrompt } from "./hero-prompt";

const valuePoints = [
  {
    title: "一句话开站",
    body: "用 brief 描述受众与动作，进入工作台后生成可预览的多页站。",
  },
  {
    title: "预览再发布",
    body: "先看预览与结构，确认后再走发布闸——不把半成品当线上。",
  },
  {
    title: "同一工作台",
    body: "营销只带你进门；生成、登录与项目仍在既有创作流程里。",
  },
];

const showcases = [
  {
    title: "示例 · 品牌介绍 + 行动页",
    src: "/marketing/showcase-brand.png",
    alt: "品牌落地页示意预览",
  },
  {
    title: "示例 · 活动报名说明站",
    src: "/marketing/showcase-event.png",
    alt: "活动报名页示意预览",
  },
  {
    title: "示例 · 产品卖点多页",
    src: "/marketing/showcase-product.png",
    alt: "产品卖点页示意预览",
  },
  {
    title: "示例 · 工作室作品集骨架",
    src: "/marketing/showcase-portfolio.png",
    alt: "作品集站点示意预览",
  },
];

const faqs = [
  {
    q: "首页会直接帮我生成网站吗？",
    a: "不会。首页只收集想法；真正的创建与生成发生在工作台 /home。",
  },
  {
    q: "没登录能点「开始生成」吗？",
    a: "可以带着 brief 进入工作台；生成时若未登录，会提示你先登录。",
  },
  {
    q: "有模板市场或发现页吗？",
    a: "本期没有。顶栏只保留关于、工作台与登录，避免假入口。",
  },
];

export function MarketingHome() {
  return (
    <div>
      <section className="relative isolate min-h-[min(92vh,880px)] overflow-hidden">
        <Image
          src="/marketing/marketing-hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-[#f6f3ee]/95 via-[#f6f3ee]/78 to-[#f6f3ee]/25"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#f6f3ee] via-transparent to-[#f6f3ee]/40"
        />
        <div className="relative mx-auto flex min-h-[min(92vh,880px)] max-w-5xl flex-col justify-end px-4 pb-16 pt-24 md:px-6 md:pb-20">
          <p className="font-display text-3xl tracking-tight text-stone-900 md:text-4xl">
            Atoms
          </p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl leading-[1.12] text-stone-900 md:text-6xl">
            说话，生成可预览的站点
          </h1>
          <p className="mt-4 max-w-xl text-lg text-stone-700">
            用一句话说明给谁、提供什么、访客下一步——进入工作台继续创作与发布。
          </p>
          <div className="mt-8 max-w-xl rounded-xl border border-stone-200/80 bg-[#f6f3ee]/80 p-4 shadow-sm backdrop-blur-sm md:p-5">
            <HeroPrompt />
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200/80 bg-white/40">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 md:grid-cols-3 md:px-6">
          {valuePoints.map((item) => (
            <div key={item.title}>
              <h2 className="font-display text-xl text-stone-900">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 md:px-6">
        <h2 className="font-display text-2xl text-stone-900">能构建什么</h2>
        <p className="mt-2 max-w-2xl text-stone-600">
          示意预览：落地页、活动站、产品说明、作品集骨架。不是访客已发布的生产域。
        </p>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
          {showcases.map((item) => (
            <li key={item.title} className="overflow-hidden rounded-xl border border-stone-200 bg-white/70">
              <div className="relative aspect-[4/3] bg-stone-100">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              <p className="px-4 py-3 text-sm text-stone-700">{item.title}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-stone-200/80 bg-[#efe8de]/50">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-6 px-4 py-12 md:px-6">
          <div>
            <h2 className="font-display text-2xl text-stone-900">轻量信任</h2>
            <p className="mt-2 max-w-xl text-sm text-stone-600">
              内测阶段：数字不承诺；流程是 brief → 预览 → 人闸发布。
            </p>
          </div>
          <p className="text-sm uppercase tracking-[0.18em] text-teal-900/80">
            Preview · Gate · Live
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 md:px-6">
        <h2 className="font-display text-2xl text-stone-900">常见问题</h2>
        <Accordion className="mt-4 max-w-2xl">
          {faqs.map((item) => (
            <AccordionItem key={item.q} title={item.q}>
              {item.a}
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 md:px-6">
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white/55">
          <div className="grid md:grid-cols-[1.1fr_0.9fr]">
            <div className="px-6 py-10 md:px-10">
              <h2 className="font-display text-2xl text-stone-900">
                准备好了就进工作台
              </h2>
              <p className="mt-2 max-w-xl text-stone-600">
                已有账号可直接打开创作页；也可以先从上方 Hero 带上 brief。
              </p>
              <div className="mt-6">
                <Button asChild size="lg">
                  <Link href="/home">打开工作台</Link>
                </Button>
              </div>
            </div>
            <div className="relative min-h-48 md:min-h-full">
              <Image
                src="/marketing/showcase-product.png"
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
