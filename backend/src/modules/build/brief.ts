/** Three elements: who / what / next step. Structured fields win over prose. */
export function needsClarify(
  brief: string,
  structured?: { audience?: string; offer?: string; cta?: string },
): boolean {
  const hasStructured =
    Boolean(structured?.audience?.trim()) ||
    Boolean(structured?.offer?.trim()) ||
    Boolean(structured?.cta?.trim());
  if (hasStructured && structured) {
    return (
      !structured.audience?.trim() ||
      !structured.offer?.trim() ||
      !structured.cta?.trim()
    );
  }
  const lines = brief
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length >= 3) return false;
  return brief.trim().length < 80;
}

// No \b — JS word boundaries are ASCII-only and miss CJK phrases.
const DENY = /(造谣诽谤|仇恨屠杀|儿童色情)/i;

export function policyDenied(text: string): boolean {
  return DENY.test(text);
}
