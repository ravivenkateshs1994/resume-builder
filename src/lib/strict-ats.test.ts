import { describe, expect, it } from "vitest";
import type { ResumeData } from "@/types/resume";
import { atsConfig, strictAtsConfig } from "@/config/ats.config";
import { buildResumeIntelligenceReport } from "./resume-intelligence";

const resumeData: Partial<ResumeData> = {
  personalInfo: {
    fullName: "Alex Morgan",
    email: "alex@example.com",
    phone: "555-555-5555",
    location: "Austin, TX",
    linkedin: "https://linkedin.com/in/alexmorgan",
    jobTitle: "Frontend Engineer",
  },
  targetRole: "Frontend Engineer",
  summary: "Frontend engineer building React and TypeScript applications for internal teams.",
  workExperience: [
    {
      id: "exp-1",
      company: "Acme Labs",
      title: "Frontend Engineer",
      location: "Remote",
      startDate: "Jan 2020",
      endDate: "Present",
      description:
        "<ul><li><p>Built React and TypeScript dashboards for internal operations.</p></li><li><p>Improved conversion by 18% with UX refinements.</p></li></ul>",
    },
  ],
  education: [],
  skills: ["React", "TypeScript", "SQL"],
  certifications: [],
};

const jobDescription =
  "We need a Frontend Engineer with React, TypeScript, GraphQL, and 4+ years of experience. Responsibilities include building UI and collaborating with design.";

describe("strict ATS profile for gap analysis", () => {
  it("is stricter than the default profile on every threshold it changes", () => {
    expect(strictAtsConfig.thresholds.atsStrong).toBeGreaterThan(atsConfig.thresholds.atsStrong);
    expect(strictAtsConfig.thresholds.recruiterStrong).toBeGreaterThan(atsConfig.thresholds.recruiterStrong);
    expect(strictAtsConfig.thresholds.atsWeak).toBeGreaterThan(atsConfig.thresholds.atsWeak);
    expect(strictAtsConfig.thresholds.keywordAlert).toBeGreaterThan(atsConfig.thresholds.keywordAlert);
    expect(strictAtsConfig.quality.idealActionVerbs).toBeGreaterThan(atsConfig.quality.idealActionVerbs);
  });

  it("scores the same resume no higher under strict mode, and keeps the synonym rules", async () => {
    const lenient = await buildResumeIntelligenceReport({ resumeData, jobDescription, useAi: false });
    const strict = await buildResumeIntelligenceReport({ resumeData, jobDescription, useAi: false, strict: true });

    expect(strict.deterministicAnalysis.qualityScore).toBeLessThan(lenient.deterministicAnalysis.qualityScore);
    expect(strict.atsCompatibilityScore).toBeLessThanOrEqual(lenient.atsCompatibilityScore);
    expect(strict.overallScore).toBeLessThanOrEqual(lenient.overallScore);
    // Synonym handling is unchanged, so the same skills match in both modes.
    expect(strict.matchedSkills).toEqual(lenient.matchedSkills);
  });

  it("uses the default profile when strict is not requested", async () => {
    const first = await buildResumeIntelligenceReport({ resumeData, jobDescription, useAi: false });
    const second = await buildResumeIntelligenceReport({ resumeData, jobDescription, useAi: false, strict: false });
    expect(second.overallScore).toBe(first.overallScore);
  });
});
