/** Brief handoff between marketing Hero and post-login create resume. */

export const BRIEF_STORAGE_KEY = "atoms.briefDraft";
const MAX_CHARS = 32_000;

export function persistBriefForHandoff(text: string): void {
  if (typeof window === "undefined") return;
  const clipped = text.slice(0, MAX_CHARS);
  try {
    sessionStorage.setItem(BRIEF_STORAGE_KEY, clipped);
  } catch {
    // quota / private mode — store alone may still work
  }
}

/** Read once and clear. Returns null if empty/missing. */
export function consumeBriefHandoff(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(BRIEF_STORAGE_KEY);
    sessionStorage.removeItem(BRIEF_STORAGE_KEY);
    const trimmed = raw?.trim();
    return trimmed ? trimmed.slice(0, MAX_CHARS) : null;
  } catch {
    return null;
  }
}
