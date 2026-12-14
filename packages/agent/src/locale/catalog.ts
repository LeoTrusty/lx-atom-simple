/** Site content + assistant reply language — not product UI locale. */

export type SiteLocaleMeta = {
  id: string;
  /** BCP 47 tag for <html lang> */
  htmlLang: string;
  /** Short label for product UI (zh-CN product shell). */
  label: string;
  /** English name for stable system-prompt wording (KV-cache friendly). */
  englishName: string;
};

export const DEFAULT_SITE_LOCALE = "zh" as const;

/**
 * Closed enum — keep small so system-prompt prefixes stay cacheable.
 * Do not accept free-form language strings in the agent path.
 */
export const SITE_LOCALE_CATALOG: readonly SiteLocaleMeta[] = [
  {
    id: "zh",
    htmlLang: "zh-CN",
    label: "简体中文",
    englishName: "Simplified Chinese",
  },
  {
    id: "zh-TW",
    htmlLang: "zh-TW",
    label: "繁體中文",
    englishName: "Traditional Chinese",
  },
  {
    id: "en",
    htmlLang: "en",
    label: "English",
    englishName: "English",
  },
  {
    id: "ja",
    htmlLang: "ja",
    label: "日本語",
    englishName: "Japanese",
  },
  {
    id: "ko",
    htmlLang: "ko",
    label: "한국어",
    englishName: "Korean",
  },
] as const;

const IDS = new Set(SITE_LOCALE_CATALOG.map((l) => l.id));

export function isSiteLocale(id: string): boolean {
  return IDS.has(id);
}

export function normalizeSiteLocale(id: string | null | undefined): string {
  if (id && IDS.has(id)) return id;
  return DEFAULT_SITE_LOCALE;
}

export function getSiteLocale(
  id: string | null | undefined,
): SiteLocaleMeta {
  const nid = normalizeSiteLocale(id);
  return SITE_LOCALE_CATALOG.find((l) => l.id === nid)!;
}

/**
 * Heuristic from brief / user message script. Prefer explicit siteLocale
 * when the host already chose one; use this only as create-time default.
 */
export function inferSiteLocaleFromText(text: string | null | undefined): string {
  const sample = (text ?? "").slice(0, 4000);
  if (!sample.trim()) return DEFAULT_SITE_LOCALE;

  if (/[\u3040-\u30ff]/.test(sample)) return "ja";
  if (/[\uac00-\ud7af]/.test(sample)) return "ko";

  const hasHan = /[\u4e00-\u9fff]/.test(sample);
  if (hasHan) {
    // Light traditional markers; otherwise Simplified Chinese.
    if (/[繁體臺灣澳門資訊軟體擴充]/.test(sample)) return "zh-TW";
    return "zh";
  }

  // Latin-heavy → English when no CJK.
  if (/[A-Za-z]{3,}/.test(sample)) return "en";
  return DEFAULT_SITE_LOCALE;
}

/** Map browser / Accept-Language tags onto the closed catalog. */
export function inferSiteLocaleFromBrowserTag(
  tag: string | null | undefined,
): string {
  const raw = (tag ?? "").trim().toLowerCase();
  if (!raw) return DEFAULT_SITE_LOCALE;
  const primary = raw.split(",")[0]?.trim().split(";")[0]?.trim() ?? "";
  if (!primary) return DEFAULT_SITE_LOCALE;
  if (primary === "zh-tw" || primary === "zh-hk" || primary === "zh-mo") {
    return "zh-TW";
  }
  if (primary === "zh" || primary.startsWith("zh-")) return "zh";
  if (primary === "ja" || primary.startsWith("ja-")) return "ja";
  if (primary === "ko" || primary.startsWith("ko-")) return "ko";
  if (primary === "en" || primary.startsWith("en-")) return "en";
  return DEFAULT_SITE_LOCALE;
}

/**
 * Fixed English template + catalog englishName/htmlLang only.
 * Keeps system-prompt shape stable for KV cache (5 locale variants).
 */
export function buildLocalePromptBlock(
  siteLocaleId: string | null | undefined,
): string {
  const locale = getSiteLocale(siteLocaleId);
  return [
    `## Site & reply language: ${locale.englishName}`,
    `- Write all assistant narration (plans, progress, explanations) in ${locale.englishName}.`,
    `- Write all generated site copy (visible HTML text) in ${locale.englishName}.`,
    `- Set <html lang="${locale.htmlLang}"> on every HTML page.`,
    "- Keep code identifiers, file paths, and HTML/CSS/JS syntax in English as usual.",
  ].join("\n");
}
