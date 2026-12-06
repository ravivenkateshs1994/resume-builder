import type { CareerLevel, RoleCategory, TemplateCatalogItem, TemplateCategory } from "@/lib/templateCatalog";

export type MatchRole = Exclude<RoleCategory, "all">;
export type MatchLevel = Exclude<CareerLevel, "all">;
export type MatchVibe = "clean" | "bold" | "formal" | "ats";

export interface MatchAnswers {
  role: MatchRole;
  level: MatchLevel;
  vibe: MatchVibe;
}

export interface TemplateMatch {
  template: TemplateCatalogItem;
  /** 0-100, how many of the three answers this template satisfies. */
  percent: number;
  reasons: string[];
}

export const ROLE_OPTIONS: { value: MatchRole; label: string }[] = [
  { value: "software", label: "Software and data" },
  { value: "design", label: "Design and creative" },
  { value: "product", label: "Product and marketing" },
  { value: "operations", label: "Operations and delivery" },
  { value: "leadership", label: "Leadership and finance" },
];

export const LEVEL_OPTIONS: { value: MatchLevel; label: string }[] = [
  { value: "entry", label: "Just starting out" },
  { value: "mid", label: "A few years in" },
  { value: "senior", label: "Senior or lead" },
];

export const VIBE_OPTIONS: { value: MatchVibe; label: string; hint: string }[] = [
  { value: "clean", label: "Clean and simple", hint: "Quiet, easy to skim" },
  { value: "bold", label: "Modern and bold", hint: "Strong hierarchy, more personality" },
  { value: "formal", label: "Formal and polished", hint: "Traditional, boardroom-ready" },
  { value: "ats", label: "Maximum ATS safety", hint: "Plain structure parsers love" },
];

const VIBE_CATEGORY: Record<MatchVibe, TemplateCategory> = {
  clean: "simple",
  bold: "modern",
  formal: "professional",
  ats: "ats",
};

const LEVEL_ORDER: MatchLevel[] = ["entry", "mid", "senior"];

const ROLE_LABEL = Object.fromEntries(ROLE_OPTIONS.map((o) => [o.value, o.label.toLowerCase()])) as Record<MatchRole, string>;
const LEVEL_LABEL: Record<MatchLevel, string> = { entry: "Entry-level", mid: "Mid-level", senior: "Senior" };
const CATEGORY_LABEL: Record<TemplateCategory, string> = {
  simple: "Clean, simple layout",
  modern: "Modern layout",
  professional: "Formal, professional layout",
  ats: "ATS-first layout",
};

/** Points available from the three answers; the ATS score only breaks ties. */
const MAX_POINTS = 8;

/**
 * Rank templates for three plain-language answers. Role fit is worth 3 points, vibe 3, and
 * career level 2 (1 for an adjacent level). Everything is derived from catalog fields, so
 * the result is explainable: each point comes with a reason shown to the user.
 */
export function matchTemplates(templates: TemplateCatalogItem[], answers: MatchAnswers, limit = 3): TemplateMatch[] {
  const wantedCategory = VIBE_CATEGORY[answers.vibe];

  const scored = templates.map((template) => {
    let points = 0;
    const reasons: string[] = [];

    if (template.roleCategory === answers.role) {
      points += 3;
      reasons.push(`Built for ${ROLE_LABEL[answers.role]} roles`);
    }

    if (template.levelCategory === answers.level) {
      points += 2;
      reasons.push(`${LEVEL_LABEL[answers.level]} fit`);
    } else if (
      template.levelCategory !== "all" &&
      Math.abs(LEVEL_ORDER.indexOf(template.levelCategory as MatchLevel) - LEVEL_ORDER.indexOf(answers.level)) === 1
    ) {
      points += 1;
      reasons.push(`Close to ${LEVEL_LABEL[answers.level].toLowerCase()}`);
    }

    if (template.category === wantedCategory) {
      points += 3;
      reasons.push(CATEGORY_LABEL[template.category]);
    } else if (answers.vibe === "ats" && template.tags.some((tag) => /ats/i.test(tag))) {
      points += 1.5;
      reasons.push("Tagged ATS optimized");
    }

    if ((template.atsScore ?? 0) >= 90) reasons.push(`ATS ${template.atsScore}`);

    const tieBreak = (template.atsScore ?? 0) / 1000; // always under 0.1
    return {
      template,
      points,
      sort: points + tieBreak,
      reasons,
    };
  });

  return scored
    .sort((a, b) => b.sort - a.sort)
    .slice(0, limit)
    .map(({ template, points, reasons }) => ({
      template,
      percent: Math.round((points / MAX_POINTS) * 100),
      reasons: reasons.slice(0, 4),
    }));
}
