import { readFileSync, existsSync } from "node:fs";
import * as path from "node:path";
import { buildLocalePromptBlock } from "../locale/catalog";
import {
  DEFAULT_DESIGN_SKILL_ID,
  normalizeDesignSkillId,
} from "./catalog";

const APPLY_HINT = `Apply this design system to all generated HTML/CSS/JS.
Use its color tokens, typography, spacing, and Do/Don't rules.
Do not ship grayscale-only or generic unstyled template looks when this skill defines a palette.`;

function skillsRoot(): string {
  // dist/skills → ../../skills/design
  const candidates = [
    path.resolve(__dirname, "../../skills/design"),
    path.resolve(__dirname, "../../../skills/design"),
  ];
  for (const c of candidates) {
    if (existsSync(path.join(c, DEFAULT_DESIGN_SKILL_ID, "SKILL.md"))) {
      return c;
    }
  }
  return candidates[0]!;
}

/** Read SKILL.md body for a catalog id (falls back to clean). */
export function loadDesignSkillMarkdown(
  skillId: string | null | undefined,
): { id: string; markdown: string } {
  const id = normalizeDesignSkillId(skillId);
  const file = path.join(skillsRoot(), id, "SKILL.md");
  const fallback = path.join(
    skillsRoot(),
    DEFAULT_DESIGN_SKILL_ID,
    "SKILL.md",
  );
  const target = existsSync(file) ? file : fallback;
  const resolvedId = existsSync(file) ? id : DEFAULT_DESIGN_SKILL_ID;
  const markdown = readFileSync(target, "utf8");
  return { id: resolvedId, markdown };
}

/**
 * System prompt layout (KV-cache friendly):
 * 1) immutable policy
 * 2) closed-enum locale block (few variants)
 * 3) design skill markdown (many variants — keep last)
 */
export function buildSystemPromptWithDesignSkill(
  basePolicy: string,
  skillId: string | null | undefined,
  siteLocaleId?: string | null,
): string {
  const { id, markdown } = loadDesignSkillMarkdown(skillId);
  return [
    basePolicy.trim(),
    "",
    buildLocalePromptBlock(siteLocaleId),
    "",
    `## Active design skill: ${id}`,
    APPLY_HINT,
    "",
    markdown.trim(),
  ].join("\n");
}
