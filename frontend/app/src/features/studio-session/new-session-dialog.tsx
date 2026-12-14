"use client";

import { api, ApiClientError } from "@/api/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { newClientRequestId } from "@/lib/id";
import { cn } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";

/** 新会话表单本体；弹框与空工作台内联共用。 */
export function NewSessionForm(props: {
  className?: string;
  /** 关闭/返回；不传则不显示右上角按钮 */
  onDismiss?: () => void;
  dismissLabel?: string;
  /** 变为 true 时重置表单（弹框每次打开） */
  resetWhen?: boolean;
  /** 创建成功后额外回调（如关弹框）；默认仍会 router.push */
  onCreated?: (projectId: string) => void;
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const labelId = useId();
  const [brief, setBrief] = useState("");
  const [skillId, setSkillId] = useState<string>(DEFAULT_DESIGN_SKILL_ID);
  const [siteLocale, setSiteLocale] = useState<string>(DEFAULT_SITE_LOCALE);
  const [localeTouched, setLocaleTouched] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (props.resetWhen === false) return;
    if (props.resetWhen === undefined) return;
    setBrief("");
    setSkillId(DEFAULT_DESIGN_SKILL_ID);
    setSiteLocale(inferSiteLocaleFromBrowserTag(navigator.language));
    setLocaleTouched(false);
    setPickerOpen(false);
    setError(null);
  }, [props.resetWhen]);

  useEffect(() => {
    if (localeTouched || brief.trim()) return;
    setSiteLocale(inferSiteLocaleFromBrowserTag(navigator.language));
  }, [localeTouched, brief]);

  const createAndGenerate = useMutation({
    mutationFn: async () => {
      const text = brief.trim();
      const locale = localeTouched
        ? siteLocale
        : resolveCreateSiteLocale(text);
      const { projectId } = await api.projectCreate(text, {
        designSkillId: skillId,
        siteLocale: locale,
      });
      await api.generateStart(projectId, text, newClientRequestId());
      return projectId;
    },
    onSuccess: (projectId) => {
      void qc.invalidateQueries({ queryKey: ["projects"] });
      props.onCreated?.(projectId);
      router.push(`/p/${projectId}`);
    },
    onError: (err) => {
      if (err instanceof ApiClientError) {
        const body = err.body as {
          error?: { message?: string };
          clarifyPrompt?: string;
        } | null;
        setError(
          body?.clarifyPrompt ||
            body?.error?.message ||
            "无法创建会话",
        );
        return;
      }
      setError("无法创建会话");
    },
  });

  const busy = createAndGenerate.isPending;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!brief.trim()) {
      setError("先写一句想法，再说给谁、提供什么、下一步。");
      return;
    }
    setError(null);
    createAndGenerate.mutate();
  }

  return (
    <>
      <div
        className={cn(
          "flex h-[min(88vh,48rem)] flex-col overflow-hidden rounded-xl border border-stone-200 bg-[#faf8f5] shadow-sm",
          props.className,
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-stone-200 px-5 py-5">
          <div className="min-w-0 pr-2">
            <h2 className="font-display text-xl text-stone-900 md:text-2xl">
              新会话
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-500">
              用几句话说明受众、提供什么、访客下一步；左下角选视觉策略。创建后仍在
              Studio，不会跳回首页。
            </p>
          </div>
          {props.onDismiss ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={props.onDismiss}
            >
              {props.dismissLabel ?? "关闭"}
            </Button>
          ) : null}
        </div>

        <form
          onSubmit={onSubmit}
          className="flex min-h-0 flex-1 flex-col gap-4 px-5 pb-5 pt-1"
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-stone-300 bg-white shadow-sm">
            <label
              htmlFor={labelId}
              className="shrink-0 border-b border-stone-100 px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-stone-500"
            >
              Brief
            </label>
            <Textarea
              id={labelId}
              value={brief}
              onChange={(e) => {
                const next = e.target.value;
                setBrief(next);
                if (!localeTouched) {
                  setSiteLocale(resolveCreateSiteLocale(next));
                }
              }}
              placeholder={"给谁…\n提供什么…\n访客下一步…"}
              disabled={busy}
              className="min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent px-4 py-4 text-base leading-relaxed shadow-none focus-visible:ring-0"
            />
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 px-3 py-3">
              <div className="flex min-w-0 flex-wrap items-end gap-3">
                <div className="min-w-0">
                  <p className="mb-1.5 text-[11px] text-stone-500">视觉策略</p>
                  <DesignSkillChip
                    value={skillId}
                    disabled={busy}
                    onOpen={() => setPickerOpen(true)}
                  />
                </div>
                <div className="min-w-0">
                  <p className="mb-1.5 text-[11px] text-stone-500">站点语言</p>
                  <SiteLocaleSelect
                    value={siteLocale}
                    disabled={busy}
                    onChange={(id) => {
                      setLocaleTouched(true);
                      setSiteLocale(id);
                    }}
                  />
                </div>
              </div>
              <Button type="submit" size="lg" disabled={busy}>
                {busy ? "创建中…" : "开始生成"}
              </Button>
            </div>
          </div>

          {error ? (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : (
            <p className="text-sm text-stone-500">
              生成开始后会打开新会话详情；可随时在左侧历史里切回来。
            </p>
          )}
        </form>
      </div>
      <DesignSkillPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        value={skillId}
        disabled={busy}
        onSelect={setSkillId}
      />
    </>
  );
}

export function NewSessionDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        aria-describedby="new-session-desc"
        className="h-[min(88vh,48rem)] border-0 bg-transparent p-0 shadow-none"
      >
        <DialogTitle className="sr-only">新会话</DialogTitle>
        <DialogDescription id="new-session-desc" className="sr-only">
          用几句话说明受众、提供什么、访客下一步；创建后仍在 Studio。
        </DialogDescription>
        <NewSessionForm
          className="h-full shadow-lg"
          resetWhen={props.open}
          dismissLabel="关闭"
          onDismiss={() => props.onOpenChange(false)}
          onCreated={() => props.onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
