/** Closed enum aligned with packages/agent/src/locale/catalog.ts */

export const DEFAULT_SITE_LOCALE = 'zh' as const;

const IDS = new Set(['zh', 'zh-TW', 'en', 'ja', 'ko']);

export function isSiteLocale(id: string): boolean {
  return IDS.has(id);
}

export function normalizeSiteLocale(id: string | null | undefined): string {
  if (id && IDS.has(id)) return id;
  return DEFAULT_SITE_LOCALE;
}

/** Parse optional body field; empty → default; invalid → null (caller throws). */
export function parseSiteLocaleInput(
  raw: unknown,
): { ok: true; value: string } | { ok: false } {
  if (raw === undefined || raw === null || raw === '') {
    return { ok: true, value: DEFAULT_SITE_LOCALE };
  }
  if (typeof raw !== 'string' || !IDS.has(raw)) return { ok: false };
  return { ok: true, value: raw };
}

/** Heuristic from brief script when client omits siteLocale. */
export function inferSiteLocaleFromText(text: string | null | undefined): string {
  const sample = (text ?? '').slice(0, 4000);
  if (!sample.trim()) return DEFAULT_SITE_LOCALE;

  if (/[\u3040-\u30ff]/.test(sample)) return 'ja';
  if (/[\uac00-\ud7af]/.test(sample)) return 'ko';

  const hasHan = /[\u4e00-\u9fff]/.test(sample);
  if (hasHan) {
    if (/[繁體臺灣澳門資訊軟體擴充]/.test(sample)) return 'zh-TW';
    return 'zh';
  }

  if (/[A-Za-z]{3,}/.test(sample)) return 'en';
  return DEFAULT_SITE_LOCALE;
}
