"use client";

import { api, ApiClientError } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DesignSkillChip,
  DesignSkillPicker,
} from "@/features/design-skill/design-skill-picker";
import { DEFAULT_DESIGN_SKILL_ID } from "@/features/design-skill/catalog";
import {
  DEFAULT_SITE_LOCALE,
  inferSiteLocaleFromBrowserTag,
  resolveCreateSiteLocale,
} from "@/features/site-locale/catalog";
import { SiteLocaleSelect } from "@/features/site-locale/site-locale-select";
import { persistBriefForHandoff } from "@/lib/brief-handoff";
import { newClientRequestId } from "@/lib/id";
import { useStudioUiStore } from "@/stores/studio-ui";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";

type Phase = "idle" | "editing" | "invalid" | "handoff";

export function HeroPrompt() {
  const router = useRouter();
  const setBriefDraft = useStudioUiStore((s) => s.setBriefDraft);
  const [heroDraft, setHeroDraft] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [skillId, setSkillId] = useState<string>(DEFAULT_DESIGN_SKILL_ID);
  const [siteLocale, setSiteLocale] = useState<string>(DEFAULT_SITE_LOCALE);
  const [localeTouched, setLocaleTouched] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const labelId = useId();

  useEffect(() => {
    if (localeTouched || heroDraft.trim()) return;
    setSiteLocale(inferSiteLocaleFromBrowserTag(navigator.language));
  }, [localeTouched, heroDraft]);

  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api.me(),
    retry: false,
  });

  const createAndGenerate = useMutation({
    mutationFn: async () => {
      const brief = heroDraft.trim();
      const locale = localeTouched
        ? siteLocale
        : resolveCreateSiteLocale(brief);
      const { projectId } = await api.projectCreate(brief, {
        designSkillId: skillId,
        siteLocale: locale,
      });
      await api.generateStart(projectId, brief, newClientRequestId());
      return projectId;
    },
    onSuccess: (projectId) => {
      router.push(`/p/${projectId}`);
    },
    onError: (err) => {
      setPhase("editing");
      if (err instanceof ApiClientError) {
        if (err.status === 401) {
          setBriefDraft(heroDraft.trim());
          persistBriefForHandoff(heroDraft.trim());
          router.push("/login");
          return;
        }
        const body = err.body as {
          error?: { message?: string };
          clarifyPrompt?: string;
        } | null;
        setError(
          body?.clarifyPrompt ||
            body?.error?.message ||
            "无法生成，请检查登录与 brief。",
        );
        return;
      }
      setError("无法生成，请先登录。");
    },
  });

  const submitting = phase === "handoff" || createAndGenerate.isPending;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = heroDraft.trim();
    if (!text) {
      setPhase("invalid");
      return;
    }
    setError(null);
    setBriefDraft(text);
    persistBriefForHandoff(text);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("marketing_hero_submit", {
          detail: { len: text.length },
        }),
      );
    }
    if (me.isError) {
      router.push("/login");
      return;
    }
    setPhase("handoff");
    createAndGenerate.mutate();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label htmlFor={labelId} className="sr-only">
        描述你想生成的站点
      </label>
      <div className="overflow-hidden rounded-xl border border-stone-300 bg-white/85 shadow-sm">
        <Textarea
          id={labelId}
          value={heroDraft}
          onChange={(e) => {
            const next = e.target.value;
            setHeroDraft(next);
            setPhase(next.trim() ? "editing" : "idle");
            if (!localeTouched) {
              setSiteLocale(resolveCreateSiteLocale(next));
            }
          }}
          placeholder={"给谁…\n提供什么…\n访客下一步…"}
          className="min-h-32 resize-none rounded-none border-0 bg-transparent px-4 pt-3 pb-2 text-base shadow-none focus-visible:ring-0"
          disabled={submitting}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 px-2 py-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <DesignSkillChip
              value={skillId}
              onOpen={() => setPickerOpen(true)}
              disabled={submitting}
              compact
            />
            <SiteLocaleSelect
              value={siteLocale}
              compact
              disabled={submitting}
              onChange={(id) => {
                setLocaleTouched(true);
                setSiteLocale(id);
              }}
            />
          </div>
          <Button type="submit" size="sm" disabled={submitting}>
            {createAndGenerate.isPending ? "生成中…" : "开始生成"}
          </Button>
        </div>
      </div>
      <DesignSkillPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        value={skillId}
        onSelect={setSkillId}
      />
      {phase === "invalid" ? (
        <p className="text-sm text-red-700" role="alert">
          先写一句想法，再开始生成。
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
