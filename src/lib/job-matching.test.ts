import { describe, expect, it } from "vitest";
import { rankJobListings } from "./job-matching";
import type { CandidateProfile, JobListing } from "@/types/jobs";

const candidate = {
  careerStage: "EXPERIENCED",
  derivedSeniority: "mid",
  yearsOfExperience: 3,
  location: "Bengaluru",
  currentTitle: "Software Engineer",
  topTitles: ["Software Engineer"],
  skills: ["React", "TypeScript"],
  hasWorkExperience: true,
  hasInternshipExperience: false,
  hasProjects: true,
  hasLeadershipSignals: false,
  educationSummary: [],
  keywords: ["react"],
} as unknown as CandidateProfile;

function job(id: string, title: string, postedAt: string): JobListing {
  return {
    id,
    source: "jooble",
    externalId: id,
    title,
    company: "Acme",
    location: "Bengaluru",
    remote: false,
    employmentType: "full_time",
    experienceLevel: "mid",
    description: "Work on product features.",
    applyUrl: `https://jooble.org/desc/${id}`,
    skills: [],
    preferredSkills: [],
    tags: [],
    postedAt,
    bestForStage: ["EXPERIENCED"],
  };
}

describe("rankJobListings", () => {
  const jobs = [
    job("1", "Data Analyst", "2026-01-01T00:00:00.000Z"),
    job("2", "Frontend Engineer", "2026-01-02T00:00:00.000Z"),
    job("3", "Backend Engineer", "2026-01-03T00:00:00.000Z"),
  ];

  it("keeps provider order and every result when keepProviderOrder is set", () => {
    const ranked = rankJobListings(candidate, jobs, { query: "engineer", limit: 10, keepProviderOrder: true });
    expect(ranked.map((item) => item.id)).toEqual(["1", "2", "3"]);
    expect(ranked[0].matchScore).toBeTypeOf("number");
    expect(ranked[0].matchReasons).toBeInstanceOf(Array);
  });

  it("still filters and re-sorts by default", () => {
    const ranked = rankJobListings(candidate, jobs, { query: "engineer", limit: 10 });
    expect(ranked.map((item) => item.id)).not.toContain("1");
  });

  it("respects the limit in provider order", () => {
    const ranked = rankJobListings(candidate, jobs, { limit: 2, keepProviderOrder: true });
    expect(ranked.map((item) => item.id)).toEqual(["1", "2"]);
  });
});
