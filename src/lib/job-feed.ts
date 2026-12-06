import { canUseJooble, fetchJoobleJobListings } from "@/lib/job-providers/jooble";
import type { JobListing } from "@/types/jobs";
import type { CareerStage } from "@/types/careerStage";

function clean(value?: string | null): string {
  return (value ?? "").trim();
}

function normalizeKey(job: JobListing): string {
  return `${job.title}|${job.company}|${job.location}`.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Keeps the first occurrence of each job, so Jooble's order is preserved. */
function dedupeJobListings(jobs: JobListing[]): JobListing[] {
  const seen = new Set<string>();
  const unique: JobListing[] = [];
  for (const job of jobs) {
    const key = job.externalId ? `${job.source}:${job.externalId}`.toLowerCase() : normalizeKey(job);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(job);
  }
  return unique;
}

/**
 * Live job search. Jooble is the only provider, and results are returned in Jooble's own order
 * so the list matches a search on the Jooble website with the same keywords and location.
 */
export async function loadJobListings(options?: {
  query?: string;
  location?: string;
  careerStage?: CareerStage | string | null;
  limit?: number;
}): Promise<JobListing[]> {
  const limit = Math.max(1, Math.min(options?.limit ?? 20, 50));
  if (!canUseJooble()) return [];

  const jobs = await fetchJoobleJobListings({
    query: clean(options?.query),
    location: clean(options?.location),
    careerStage: options?.careerStage,
    limit,
  }).catch(() => []);

  return dedupeJobListings(jobs).slice(0, limit);
}
