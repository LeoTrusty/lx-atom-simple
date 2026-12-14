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
import { useMemo, useState } from "react";
import {
  DESIGN_SKILL_CATALOG,
  getDesignSkill,
  type DesignSkillMeta,
} from "./catalog";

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
}) {
  const skill = getDesignSkill(props.value);
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={props.disabled}
        onClick={props.onOpen}
        className={`inline-flex max-w-full items-center gap-2 border border-stone-300 bg-white/80 text-left hover:bg-white disabled:opacity-60 ${
          props.compact
            ? "rounded-lg py-1 pl-1 pr-2.5 text-xs"
            : "rounded-full py-1 pl-1 pr-3 text-sm"
        }`}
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
        <span className="truncate text-stone-800">
          {props.compact ? skill.name : `视觉 · ${skill.name}`}
        </span>
      </button>
      {props.hint ? (
        <span className="text-xs text-amber-800">{props.hint}</span>
      ) : null}
    </div>
  );
}
