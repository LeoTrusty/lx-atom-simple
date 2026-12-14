"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
import {
  DESIGN_SKILL_CATALOG,
  getDesignSkill,
  type DesignSkillMeta,
} from "./catalog";

const DESIGN_SKILL_GUIDE_KEY = "atoms.designSkillGuide.dismissed";

export function DesignSkillPicker(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  onSelect: (id: string) => void;
  /** When true, selecting only closes after confirm; parent may PATCH. */
  disabled?: boolean;
  footnote?: string;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return DESIGN_SKILL_CATALOG;
    return DESIGN_SKILL_CATALOG.filter(
      (s) =>
        s.id.includes(needle) || s.name.toLowerCase().includes(needle),
    );
  }, [q]);

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        aria-describedby="design-skill-desc"
        className="h-[min(88vh,52rem)] w-[min(100vw-1.5rem,36rem)]"
      >
        <DialogHeader className="shrink-0">
          <div>
            <DialogTitle>视觉策略</DialogTitle>
            <DialogDescription id="design-skill-desc">
              选一个 TypeUI 设计 skill；预览图来自公开示例。
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="sm">
              关闭
            </Button>
          </DialogClose>
        </DialogHeader>
        <div className="shrink-0 border-b border-stone-200 px-4 py-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索名称…"
            disabled={props.disabled}
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-teal-700/30 focus:ring-2"
          />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((skill) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                selected={skill.id === props.value}
                disabled={props.disabled}
                onSelect={() => {
                  props.onSelect(skill.id);
                  props.onOpenChange(false);
                }}
              />
            ))}
          </div>
        </div>
        <p className="shrink-0 border-t border-stone-200 px-4 py-2 text-xs text-stone-500">
          {props.footnote ??
            "仅影响之后的生成；已生成页面不会自动变。"}
        </p>
      </DialogContent>
    </Dialog>
  );
}

function SkillCard(props: {
  skill: DesignSkillMeta;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={`overflow-hidden rounded-lg border bg-white ${
        props.selected
          ? "border-teal-800 ring-2 ring-teal-800/30"
          : "border-stone-200"
      }`}
    >
      <button
        type="button"
        disabled={props.disabled}
        onClick={props.onSelect}
        className="block w-full text-left disabled:opacity-50"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={props.skill.imageUrl}
          alt=""
          loading="lazy"
          className="aspect-[10/6] w-full bg-stone-100 object-cover"
        />
        <div className="px-2 py-1.5">
          <p className="truncate text-sm font-medium text-stone-900">
            {props.skill.name}
          </p>
          <p className="truncate text-[11px] text-stone-400">{props.skill.id}</p>
        </div>
      </button>
      <div className="border-t border-stone-100 px-2 py-1.5">
        <a
          href={props.skill.previewUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-teal-900 underline-offset-2 hover:underline"
        >
          效果预览
        </a>
      </div>
    </div>
  );
}

export function DesignSkillChip(props: {
  value: string;
  onOpen: () => void;
  disabled?: boolean;
  hint?: string | null;
  /** Tighter control for composer toolbars (e.g. Hero input footer). */
  compact?: boolean;
  /** Show a one-time coachmark pointing at this chip (default: on when compact). */
  firstVisitGuide?: boolean;
}) {
  const skill = getDesignSkill(props.value);
  const guideEnabled = props.firstVisitGuide ?? Boolean(props.compact);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (!guideEnabled || props.disabled) return;
    try {
      if (window.localStorage.getItem(DESIGN_SKILL_GUIDE_KEY) === "1") return;
    } catch {
      return;
    }
    setGuideOpen(true);
  }, [guideEnabled, props.disabled]);

  const dismissGuide = () => {
    setGuideOpen(false);
    try {
      window.localStorage.setItem(DESIGN_SKILL_GUIDE_KEY, "1");
    } catch {
      /* ignore quota / private mode */
    }
  };

  const openPicker = () => {
    if (guideOpen) dismissGuide();
    props.onOpen();
  };

  return (
    <div className="relative flex min-w-0 flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={props.disabled}
        onClick={openPicker}
        aria-describedby={guideOpen ? "design-skill-guide" : undefined}
        className={cn(
          "inline-flex max-w-full items-center gap-2 border bg-white text-left transition disabled:opacity-60",
          props.compact
            ? "rounded-lg py-1 pl-1 pr-2.5 text-xs"
            : "rounded-full py-1 pl-1 pr-3 text-sm",
          guideOpen
            ? "border-teal-800 ring-2 ring-teal-800/35 shadow-sm"
            : "border-stone-300 bg-white/80 hover:bg-white",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={skill.imageUrl}
          alt=""
          className={
            props.compact
              ? "h-6 w-8 rounded-md object-cover"
              : "h-7 w-10 rounded-full object-cover"
          }
        />
        <span className="min-w-0 truncate">
          <span className="text-stone-500">
            {props.compact ? "视觉策略 · " : "视觉 · "}
          </span>
          <span className="font-medium text-stone-900">{skill.name}</span>
        </span>
      </button>
      {guideOpen ? (
        <div
          id="design-skill-guide"
          role="status"
          className="absolute bottom-[calc(100%+0.5rem)] left-0 z-20 w-[min(100vw-2rem,16.5rem)] rounded-lg border border-teal-900/15 bg-stone-900 px-3 py-2.5 text-left text-stone-50 shadow-lg"
        >
          <span
            aria-hidden
            className="absolute -bottom-1.5 left-5 size-3 rotate-45 border-b border-r border-teal-900/15 bg-stone-900"
          />
          <p className="text-xs leading-relaxed">
            点这里切换视觉策略（主题风格）。之后生成会按新策略出站。
          </p>
          <button
            type="button"
            onClick={dismissGuide}
            className="mt-2 text-[11px] font-medium text-teal-200 underline-offset-2 hover:underline"
          >
            知道了
          </button>
        </div>
      ) : null}
      {props.hint ? (
        <span className="text-xs text-amber-800">{props.hint}</span>
      ) : null}
    </div>
  );
}
