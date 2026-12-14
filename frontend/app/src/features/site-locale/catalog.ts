/** Mirrors packages/agent/src/locale/catalog — site + assistant reply language. */

export type SiteLocaleMeta = {
  id: string;
  htmlLang: string;
  label: string;
  englishName: string;
};

export const DEFAULT_SITE_LOCALE = "zh" as const;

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

export function getSiteLocale(id: string | null | undefined): SiteLocaleMeta {
  const nid = normalizeSiteLocale(id);
  return SITE_LOCALE_CATALOG.find((l) => l.id === nid)!;
}

export function inferSiteLocaleFromText(text: string | null | undefined): string {
  const sample = (text ?? "").slice(0, 4000);
  if (!sample.trim()) return DEFAULT_SITE_LOCALE;

  if (/[\u3040-\u30ff]/.test(sample)) return "ja";
  if (/[\uac00-\ud7af]/.test(sample)) return "ko";

  const hasHan = /[\u4e00-\u9fff]/.test(sample);
  if (hasHan) {
    if (/[繁體臺灣澳門資訊軟體擴充]/.test(sample)) return "zh-TW";
    return "zh";
  }

  if (/[A-Za-z]{3,}/.test(sample)) return "en";
  return DEFAULT_SITE_LOCALE;
}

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

/** Default for create forms: brief script first, else browser language. */
export function resolveCreateSiteLocale(brief: string): string {
  const fromBrief = inferSiteLocaleFromText(brief);
  if (brief.trim() && fromBrief) return fromBrief;
  if (typeof navigator !== "undefined") {
    return inferSiteLocaleFromBrowserTag(navigator.language);
  }
  return DEFAULT_SITE_LOCALE;
}
