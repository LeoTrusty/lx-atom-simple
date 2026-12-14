import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  DESIGN_SKILL_CATALOG,
  getDesignSkill,
} from "@/features/design-skill/catalog";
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
    body: "首页提交后直达 Studio；可切换历史会话与视觉策略。",
  },
];

/** Curated TypeUI skills for marketing grid (from docs/notes/typeui-skill.md). */
const SHOWCASE_SKILL_IDS = [
  "clean",
  "cafe",
  "bento",
  "editorial",
  "neobrutalism",
  "glassmorphism",
  "minimal",
  "vibrant",
] as const;

const skillShowcases = SHOWCASE_SKILL_IDS.map((id) => getDesignSkill(id));

const faqs = [
  {
    q: "首页会直接生成网站吗？",
    a: "会。填好想法并选择视觉策略后，登录态下会创建会话并跳进 Studio 预览。",
  },
  {
    q: "没登录能点「开始生成」吗？",
    a: "会先带你去登录；登录后请再从首页提交一次（brief 会尽量保留）。",
  },
  {
    q: "有模板市场吗？和「全部案例」有什么区别？",
    a: "没有自建模板市场或站内发现页。顶栏「全部案例」链到 TypeUI 公开风格示意；真正开站时在输入框左下角选视觉策略，由 Agent 按策略生成你的站点。",
  },
];

export function MarketingHome() {
  return (
    <div>
      <section
        id="create"
        className="relative isolate min-h-[min(92vh,880px)] overflow-hidden"
      >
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
          <div className="mt-8 max-w-xl">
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
          示例视觉策略（共 {DESIGN_SKILL_CATALOG.length}{" "}
          套可选）。开站时在输入框左下角选风格；预览图为风格示意，不是你的已发布站点。
        </p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {skillShowcases.map((skill) => (
            <li
              key={skill.id}
              className="overflow-hidden rounded-xl border border-stone-200 bg-white/70"
            >
              <a
                href={skill.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="block transition-opacity hover:opacity-95"
              >
                <div className="aspect-[16/10] bg-stone-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={skill.imageUrl}
                    alt={`${skill.name} 风格示意`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-3 py-2.5">
                  <p className="text-sm font-medium text-stone-800">
                    {skill.name}
                  </p>
                  <p className="text-[11px] text-stone-500">效果预览 ↗</p>
                </div>
              </a>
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
                从上方选好视觉策略并写下 brief，登录后直接进入 Studio。
              </p>
              <div className="mt-6">
                <Button asChild size="lg">
                  <Link href="/#create">回到输入框</Link>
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
