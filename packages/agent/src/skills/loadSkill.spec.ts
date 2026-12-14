import {
  buildSystemPromptWithDesignSkill,
  loadDesignSkillMarkdown,
} from "./loadSkill";
import { DEFAULT_DESIGN_SKILL_ID, normalizeDesignSkillId } from "./catalog";
import {
  inferSiteLocaleFromText,
  normalizeSiteLocale,
} from "../locale/catalog";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

assert(normalizeDesignSkillId(null) === DEFAULT_DESIGN_SKILL_ID, "null → clean");
assert(normalizeDesignSkillId("nope") === "clean", "unknown → clean");
assert(normalizeSiteLocale(undefined) === "zh", "locale default zh");
assert(inferSiteLocaleFromText("给附近上班族手冲") === "zh", "infer zh");
assert(inferSiteLocaleFromText("Quiet seats for office workers") === "en", "infer en");

const loaded = loadDesignSkillMarkdown("clean");
assert(loaded.id === "clean", "load clean id");
assert(/Style Foundations/i.test(loaded.markdown), "clean has foundations");

const prompt = buildSystemPromptWithDesignSkill(
  "BASE_POLICY",
  "clean",
  "zh",
);
assert(prompt.includes("BASE_POLICY"), "keeps base");
assert(prompt.includes("Site & reply language: Simplified Chinese"), "locale block");
assert(prompt.indexOf("Site & reply language") < prompt.indexOf("Active design skill"), "locale before skill");
assert(prompt.includes("Active design skill: clean"), "names skill");
assert(/do not ship grayscale-only/i.test(prompt), "apply hint");

console.log("loadSkill.spec: ok");
