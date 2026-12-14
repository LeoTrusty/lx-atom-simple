"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { persistBriefForHandoff } from "@/lib/brief-handoff";
import { useStudioUiStore } from "@/stores/studio-ui";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

type Phase = "idle" | "editing" | "invalid" | "handoff";

export function HeroPrompt() {
  const router = useRouter();
  const setBriefDraft = useStudioUiStore((s) => s.setBriefDraft);
  const [heroDraft, setHeroDraft] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const labelId = useId();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = heroDraft.trim();
    if (!text) {
      setPhase("invalid");
      return;
    }
    setPhase("handoff");
    setBriefDraft(text);
    persistBriefForHandoff(text);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("marketing_hero_submit", { detail: { len: text.length } }),
      );
    }
    router.push("/home");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label htmlFor={labelId} className="sr-only">
        描述你想生成的站点
      </label>
      <Textarea
        id={labelId}
        value={heroDraft}
        onChange={(e) => {
          setHeroDraft(e.target.value);
          setPhase(e.target.value.trim() ? "editing" : "idle");
        }}
        placeholder={"给谁…\n提供什么…\n访客下一步…"}
        className="min-h-32 border-stone-300 bg-white/80 text-base"
        disabled={phase === "handoff"}
      />
      {phase === "invalid" ? (
        <p className="text-sm text-red-700" role="alert">
          先写一句想法，再进入工作台。
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={phase === "handoff"}>
          {phase === "handoff" ? "进入中…" : "开始生成"}
        </Button>
        <p className="text-sm text-stone-500">进入现有创作页，不经过渡页。</p>
      </div>
    </form>
  );
}
