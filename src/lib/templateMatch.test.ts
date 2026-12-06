import { describe, expect, it } from "vitest";
import { TEMPLATE_CATALOG } from "@/lib/templateCatalog";
import { matchTemplates } from "@/lib/templateMatch";

describe("matchTemplates", () => {
  it("ranks a template that satisfies all three answers first with a full score", () => {
    // Pick a real catalog entry and ask for exactly what it is.
    const target = TEMPLATE_CATALOG.find((t) => t.roleCategory !== "all" && t.levelCategory !== "all");
    expect(target).toBeDefined();
    const vibe = { simple: "clean", modern: "bold", professional: "formal", ats: "ats" } as const;

    const [first] = matchTemplates(TEMPLATE_CATALOG, {
      role: target!.roleCategory as "software",
      level: target!.levelCategory as "mid",
      vibe: vibe[target!.category],
    });

    expect(first.percent).toBe(100);
    expect(first.reasons.length).toBeGreaterThan(0);
  });

  it("returns at most the requested number and sorted by descending percent", () => {
    const results = matchTemplates(TEMPLATE_CATALOG, { role: "design", level: "entry", vibe: "bold" }, 3);
    expect(results).toHaveLength(3);
    const percents = results.map((r) => r.percent);
    expect([...percents].sort((a, b) => b - a)).toEqual(percents);
  });

  it("never reports a percentage outside 0-100", () => {
    for (const role of ["software", "design", "product", "operations", "leadership"] as const) {
      for (const vibe of ["clean", "bold", "formal", "ats"] as const) {
        for (const r of matchTemplates(TEMPLATE_CATALOG, { role, level: "senior", vibe }, 20)) {
          expect(r.percent).toBeGreaterThanOrEqual(0);
          expect(r.percent).toBeLessThanOrEqual(100);
        }
      }
    }
  });
});
