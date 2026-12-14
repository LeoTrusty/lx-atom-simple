/** Generated id whitelist from docs/notes/typeui-skill.md */
export const DEFAULT_DESIGN_SKILL_ID = 'clean' as const;

const IDS = new Set(["agentic","ant","roku","artistic","bento","bold","brutalism","cafe","claymorphism","claude","clean","codex","colorful","contemporary","corporate","cosmic","creative","enterprise","dithered","doodle","dramatic","editorial","square","pulse","stitch","expressive","fantasy","fiction","flat","friendly","futuristic","glassmorphism","gradient","immersive","impeccable","levels","lingo","power","material","matrix","minimal","modern","mono","neon","neobrutalism","neumorphism","pacman","paper","perspective","premium","professional","basic","refined","retro","riso","sega","shadcn","geometric","sketch","skeumorphism","sleek","spacious","storytelling","terracotta","tetris","vibrant","vintage"]);

export function isDesignSkillId(id: string): boolean {
  return IDS.has(id);
}

export function normalizeDesignSkillId(id: string | null | undefined): string {
  if (id && IDS.has(id)) return id;
  return DEFAULT_DESIGN_SKILL_ID;
}

/** Parse optional body field; empty → default; invalid → null (caller throws). */
export function parseDesignSkillIdInput(
  raw: unknown,
): { ok: true; value: string } | { ok: false } {
  if (raw === undefined || raw === null || raw === '') {
    return { ok: true, value: DEFAULT_DESIGN_SKILL_ID };
  }
  if (typeof raw !== 'string' || !IDS.has(raw)) return { ok: false };
  return { ok: true, value: raw };
}
