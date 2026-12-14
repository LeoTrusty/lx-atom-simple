import {
  buildSystemPromptWithDesignSkill,
  loadDesignSkillMarkdown,
} from "./loadSkill";
import { DEFAULT_DESIGN_SKILL_ID, normalizeDesignSkillId } from "./catalog";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

assert(normalizeDesignSkillId(null) === DEFAULT_DESIGN_SKILL_ID, "null → clean");
assert(normalizeDesignSkillId("nope") === "clean", "unknown → clean");

const loaded = loadDesignSkillMarkdown("clean");
assert(loaded.id === "clean", "load clean id");
assert(/Style Foundations/i.test(loaded.markdown), "clean has foundations");

const prompt = buildSystemPromptWithDesignSkill(
  "BASE_POLICY",
  "clean",
);
assert(prompt.includes("BASE_POLICY"), "keeps base");
assert(prompt.includes("Active design skill: clean"), "names skill");
assert(/do not ship grayscale-only/i.test(prompt), "apply hint");

console.log("loadSkill.spec: ok");
