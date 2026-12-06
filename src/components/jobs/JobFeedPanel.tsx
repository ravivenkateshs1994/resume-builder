"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BriefcaseBusiness, Check, ExternalLink, Heart, Loader2, MapPin, Plus, Search, Sparkles, Wand2 } from "lucide-react";
import { ScoreRing } from "@/components/ui/ScoreViz";
import { NoResultsArt } from "@/components/ui/Illustrations";
import { useResumeStore } from "@/store/resumeStore";
import { useAnalysisStore } from "@/store/analysisStore";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import type { JobListing, RankedJobListing } from "@/types/jobs";

type JobFeedPayload = {
  recommendations: RankedJobListing[];
  summary?: {
    stageLabel?: string;
    totalJobs?: number;
    fresherCount?: number;
    experiencedCount?: number;
  };
};

function currencyLabel(job: JobListing): string {
  if (job.salaryMin == null && job.salaryMax == null) return "Salary not listed";
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: job.currency || "USD",
    maximumFractionDigits: 0,
  });
  if (job.salaryMin != null && job.salaryMax != null) {
    return `${formatter.format(job.salaryMin)} - ${formatter.format(job.salaryMax)}`;
  }
  if (job.salaryMin != null) return `From ${formatter.format(job.salaryMin)}`;
  return `Up to ${formatter.format(job.salaryMax ?? 0)}`;
}

const normalizeSkill = (value: string) => {
  const base = value.toLowerCase().replace(/[^a-z0-9+#.]/g, "");
  // "React.js", "ReactJS" and "React" are the same skill; "Java" and "JavaScript" are not.
  const stripped = base.replace(/\.?js$/, "");
  return stripped.length >= 3 ? stripped : base;
};

/**
 * Required skills for a job, marked by whether the candidate's resume already lists them.
 * Matching is forgiving ("React" matches "React.js") but never invents skills.
 */
function SkillFit({ required, owned }: { required: string[]; owned: string[] }) {
  const have = owned.map(normalizeSkill).filter(Boolean);
  const items = Array.from(new Set((required ?? []).filter((s) => s?.trim()))).slice(0, 6);
  if (items.length === 0) return null;

  const rows = items.map((skill) => {
    const key = normalizeSkill(skill);
    const has = Boolean(key) && have.includes(key);
    return { skill, has };
  });
  const matched = rows.filter((r) => r.has).length;

  return (
    <div className="mt-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">
        Skill fit · {matched} of {rows.length} on your resume
      </p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {rows.map(({ skill, has }) => (
          <li
            key={skill}
            className={
              has
                ? "inline-flex items-center gap-1 rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-2.5 py-0.5 text-[11px] font-semibold text-[#1b543f]"
                : "inline-flex items-center gap-1 rounded-full border border-dashed border-[#e5cfc2] bg-[#f8efea] px-2.5 py-0.5 text-[11px] font-semibold text-[#733724]"
            }
          >
            {has ? <Check className="h-3 w-3" aria-hidden="true" /> : <Plus className="h-3 w-3" aria-hidden="true" />}
            <span className="sr-only">{has ? "Have: " : "Missing: "}</span>
            {skill}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function JobFeedPanel({
  compact = false,
  showSearch = true,
  limit = compact ? 4 : 8,
  title = "Recommended jobs",
  description = "Ranked from your resume, experience stage, and role fit.",
}: {
  compact?: boolean;
  showSearch?: boolean;
  limit?: number;
  title?: string;
  description?: string;
}) {
  const router = useRouter();
  const { accessToken, isLoggedIn } = useSupabaseAuth();
  const { resumeData, careerStage } = useResumeStore();
  const setPendingAnalysis = useAnalysisStore((s) => s.setPendingAnalysis);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState(resumeData.personalInfo.location || "India");
  const [geoStatus, setGeoStatus] = useState<"idle" | "detecting" | "ready" | "error">("idle");
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [jobs, setJobs] = useState<RankedJobListing[]>([]);
  const [summary, setSummary] = useState<JobFeedPayload["summary"]>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const autoLocateAttempted = useRef(false);

  useEffect(() => {
    if (!location && resumeData.personalInfo.location) {
      setLocation(resumeData.personalInfo.location);
    }
  }, [location, resumeData.personalInfo.location]);

  const reverseGeocode = useCallback(async (latitude: number, longitude: number): Promise<string | null> => {
    const res = await fetch(`/api/location/reverse-geocode?lat=${encodeURIComponent(String(latitude))}&lon=${encodeURIComponent(String(longitude))}`);
    const payload = (await res.json().catch(() => null)) as { location?: string; displayName?: string } | null;
    if (!res.ok) {
      throw new Error(payload?.location || "Unable to resolve your location.");
    }

    return (payload?.location || payload?.displayName || "").trim() || null;
  }, []);

  const fetchApproximateLocation = useCallback(async (): Promise<string | null> => {
    const res = await fetch("/api/location/ip");
    const payload = (await res.json().catch(() => null)) as
      | { latitude?: number; longitude?: number; location?: string; city?: string; region?: string; country?: string }
      | null;

    if (!res.ok) {
      throw new Error(payload?.location || "Unable to approximate your location.");
    }

    if (typeof payload?.latitude === "number" && typeof payload?.longitude === "number") {
      try {
        const resolved = await reverseGeocode(payload.latitude, payload.longitude);
        if (resolved) return resolved;
      } catch {
        // fall through to the coarse IP result
      }
    }

    return (payload?.location || [payload?.city, payload?.region, payload?.country].filter(Boolean).join(", ")).trim() || null;
  }, [reverseGeocode]);

  const detectLocation = useCallback(async () => {
    if (geoStatus === "detecting") return;
    setGeoStatus("detecting");
    setGeoMessage(null);

    try {
      const browserLocation = await new Promise<string | null>((resolve, reject) => {
        if (typeof navigator === "undefined" || !navigator.geolocation) {
          resolve(null);
          return;
        }

        navigator.geolocation.getCurrentPosition(
          async (position) => {
            try {
              const resolved = await reverseGeocode(position.coords.latitude, position.coords.longitude);
              resolve(resolved);
            } catch (error) {
              reject(error);
            }
          },
          () => resolve(null),
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 1000 * 60 * 60 }
        );
      });

      const resolvedLocation = browserLocation || (await fetchApproximateLocation());
      if (resolvedLocation) {
        setLocation(resolvedLocation);
        setGeoStatus("ready");
        setGeoMessage(`Using ${resolvedLocation}.`);
        return;
      }

      throw new Error("We could not detect your location.");
    } catch (err) {
      setGeoStatus("error");
      setGeoMessage(err instanceof Error ? err.message : "Location detection failed.");
    }
  }, [fetchApproximateLocation, geoStatus, reverseGeocode]);

  useEffect(() => {
    if (autoLocateAttempted.current) return;
    if (location || resumeData.personalInfo.location) return;

    autoLocateAttempted.current = true;
    void detectLocation();
    // Only run once on mount so we do not repeatedly prompt the browser.
  }, [detectLocation, location, resumeData.personalInfo.location]);

  const stageLabel = useMemo(
    () => (careerStage === "FRESHER" ? "Internships and entry-level roles" : "Experienced roles and growth moves"),
    [careerStage]
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/jobs/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeData,
            careerStage,
            query,
            location,
            limit,
          }),
        });

        const payload = (await res.json().catch(() => null)) as JobFeedPayload & { error?: string } | null;
        if (!res.ok) {
          throw new Error(payload?.error || "Failed to load job recommendations.");
        }

        if (!cancelled) {
          setJobs(Array.isArray(payload?.recommendations) ? payload!.recommendations : []);
          setSummary(payload?.summary ?? {});
        }
      } catch (err) {
        if (!cancelled) {
          setJobs([]);
          setSummary({});
          setError(err instanceof Error ? err.message : "Failed to load job recommendations.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [careerStage, limit, location, query, resumeData]);

  useEffect(() => {
    let cancelled = false;

    async function loadSavedJobs() {
      if (!accessToken) {
        setSavedKeys(new Set());
        return;
      }

      try {
        const res = await fetch("/api/jobs/saved", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const payload = await res.json().catch(() => null);
        if (!res.ok || cancelled) return;

        const keys = new Set<string>();
        for (const item of Array.isArray(payload?.jobs) ? payload.jobs : []) {
          if (typeof item?.jobKey === "string") keys.add(item.jobKey);
        }
        setSavedKeys(keys);
      } catch {
        if (!cancelled) setSavedKeys(new Set());
      }
    }

    void loadSavedJobs();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  async function saveJob(job: RankedJobListing) {
    if (!isLoggedIn || !accessToken) {
      router.push("/login");
      return;
    }

    const jobKey = `${job.source}:${job.id}`;
    setSavingKey(jobKey);
    try {
      const res = await fetch("/api/jobs/saved", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          job,
          matchScore: job.matchScore,
          matchReason: job.matchReasons?.[0] ?? "",
          status: "saved",
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) throw new Error(payload?.error || "Failed to save job.");
      setSavedKeys((current) => new Set(current).add(jobKey));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save job.");
    } finally {
      setSavingKey(null);
    }
  }

  async function trackJob(job: RankedJobListing, eventType: string) {
    if (!isLoggedIn || !accessToken) return;

    try {
      await fetch("/api/jobs/track", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          job,
          eventType,
          payload: {
            stage: careerStage,
            matchScore: job.matchScore,
          },
        }),
      });
    } catch {
      // best effort only
    }
  }

  function openTailorFlow(job: RankedJobListing) {
    setPendingAnalysis({ jobDescription: job.description, result: null });
    void trackJob(job, "tailor");
    router.push("/gap-analysis/analysis");
  }

  const visibleJobs = jobs.slice(0, limit);

  return (
    <section className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white text-[#181d27] shadow-[0_18px_48px_-32px_rgba(24,29,39,0.1)]">
      {/* Masthead Strip */}
      <div className="flex flex-col gap-4 border-b border-[#dedad0] bg-[#faf9f6] p-5 md:flex-row md:items-end md:justify-between md:px-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2c3275]">{summary?.stageLabel ?? stageLabel}</p>
          <h2 className="font-editorial mt-1.5 text-2xl font-bold tracking-tight text-[#181d27] sm:text-3xl">{title}</h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#414b5c]">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-3.5 py-1.5 text-xs font-bold text-[#1b543f]">
            <BriefcaseBusiness className="h-3.5 w-3.5" />
            {summary?.totalJobs ?? jobs.length} matches
          </div>
          <a
            href="https://www.adzuna.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#dedad0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#414b5c] transition hover:border-[#181d27] hover:text-[#181d27]"
          >
            Jobs by Adzuna
          </a>
          <Link href="/create" className="crp-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm">
            <Wand2 className="h-3.5 w-3.5" />
            Tailor resume
          </Link>
        </div>
      </div>

      {/* Unified Alabaster Search & Location Toolbar */}
      {showSearch && (
        <div className="border-b border-[#dedad0] bg-[#f2f0ea] px-5 py-4 md:px-7">
          <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#cbc7bc] bg-white px-4 py-2.5">
              <Search className="h-4 w-4 text-[#596377]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search role, company, or skill"
                aria-label="Search role, company, or skill"
                className="w-full bg-transparent text-sm text-[#181d27] outline-none placeholder:text-[#596377]"
              />
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-[#cbc7bc] bg-white px-4 py-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-[#596377]" />
              <input
                type="search"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={resumeData.personalInfo.location || "Enter a city, region, or country"}
                aria-label="Location"
                className="w-full bg-transparent text-sm text-[#181d27] outline-none placeholder:text-[#596377]"
              />
              {resumeData.personalInfo.location && (
                <button
                  type="button"
                  onClick={() => setLocation(resumeData.personalInfo.location)}
                  className="shrink-0 rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#2c3275] transition hover:bg-[#dfe5f7]"
                >
                  Use resume
                </button>
              )}
              <button
                type="button"
                onClick={() => void detectLocation()}
                disabled={geoStatus === "detecting"}
                className="shrink-0 rounded-full border border-[#dedad0] bg-[#faf9f6] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#181d27] transition hover:bg-[#eae7df] disabled:opacity-60"
              >
                {geoStatus === "detecting" ? "Detecting..." : "Detect"}
              </button>
            </div>
          </div>
          {geoMessage && (
            <p className={`mt-2 text-xs font-medium ${geoStatus === "error" ? "text-[#b42318]" : "text-[#414b5c]"}`}>{geoMessage}</p>
          )}
        </div>
      )}

      <div className="p-5 md:p-7">
        {error && (
          <div className="mb-5 rounded-2xl border border-[#e5cfc2] bg-[#f8efea] px-4 py-3 text-sm text-[#733724]">{error}</div>
        )}

        <div className={compact ? "grid gap-4" : "grid gap-5 md:grid-cols-2"}>
          {loading ? (
            <div className="col-span-full" role="status" aria-live="polite" aria-busy="true">
              <span className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#414b5c]">
                <Loader2 className="h-4 w-4 animate-spin text-[#3e3bb8]" />
                Finding your best matches...
              </span>
              <div className={compact ? "grid gap-4" : "grid gap-5 md:grid-cols-2"} aria-hidden="true">
                {[0, 1, 2, 3].slice(0, compact ? 2 : 4).map((i) => (
                  <div key={i} className="rounded-3xl border border-[#e2dfd7] bg-[#faf9f6] p-5">
                    <div className="crp-skeleton h-5 w-24 rounded-full" />
                    <div className="crp-skeleton mt-4 h-6 w-3/4" />
                    <div className="crp-skeleton mt-2 h-3.5 w-1/2" />
                    <div className="crp-skeleton mt-4 h-3 w-full" />
                    <div className="crp-skeleton mt-2 h-3 w-5/6" />
                    <div className="mt-5 flex gap-2">
                      <div className="crp-skeleton h-6 w-16 rounded-full" />
                      <div className="crp-skeleton h-6 w-20 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : visibleJobs.length > 0 ? (
            visibleJobs.map((job) => {
              const jobKey = `${job.source}:${job.id}`;
              const saved = savedKeys.has(jobKey);

              return (
                <article
                  key={jobKey}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#dedad0] bg-[#faf9f6] transition-all hover:border-[#cbc7bc] hover:bg-white hover:shadow-md"
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#1b543f]">
                          {job.matchScore}% match
                        </span>
                        {job.featured && (
                          <span className="rounded-full border border-[#cfd7f0] bg-[#eceffa] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#2c3275]">
                            Featured
                          </span>
                        )}
                      </div>
                      <ScoreRing value={job.matchScore} size={56} stroke={6} caption="Match" />
                    </div>

                    <h3 className="font-editorial mt-3 text-xl font-bold leading-snug text-[#181d27]">{job.title}</h3>
                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.08em] text-[#596377]">
                      {job.company} - {job.location}
                    </p>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#414b5c]">{job.description}</p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {job.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#dedad0] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#414b5c]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <SkillFit required={job.skills} owned={resumeData.skills} />

                    <div className="mt-4 grid grid-cols-1 divide-y divide-[#dedad0] overflow-hidden rounded-2xl border border-[#dedad0] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                      <div className="p-3">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">Compensation</p>
                        <p className="mt-1 text-xs font-bold text-[#181d27] sm:text-sm">{currencyLabel(job)}</p>
                      </div>
                      <div className="bg-[#eceffa]/45 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#2c3275]">Why it matched</p>
                        <p className="mt-1 text-xs font-semibold text-[#181d27]">{job.matchReasons[0] ?? "High relevance to your profile."}</p>
                      </div>
                    </div>

                    {job.matchReasons.length > 1 && (
                      <ul className="mt-3.5 space-y-1.5 text-xs text-[#414b5c]">
                        {job.matchReasons.slice(1, 4).map((reason) => (
                          <li key={reason} className="flex items-start gap-2">
                            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3e3bb8]" />
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#dedad0] bg-white px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => openTailorFlow(job)}
                      className="crp-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      Tailor resume
                    </button>
                    <a
                      href={job.applyUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => void trackJob(job, "click")}
                      className="crp-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm"
                    >
                      Open listing
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => void saveJob(job)}
                      disabled={savingKey === jobKey}
                      className={`ml-auto inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                        saved
                          ? "border-[#e5cfc2] bg-[#f8efea] text-[#733724]"
                          : "border-[#dedad0] bg-[#faf9f6] text-[#414b5c] hover:border-[#e5cfc2] hover:bg-[#f8efea] hover:text-[#733724]"
                      } disabled:opacity-60`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${saved ? "fill-[#b42318] text-[#b42318]" : ""}`} />
                      {savingKey === jobKey ? "Saving..." : saved ? "Saved" : "Save"}
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="col-span-full flex flex-col items-center gap-4 rounded-3xl border border-dashed border-[#cbc7bc] bg-[#faf9f6] px-6 py-10 text-center text-sm text-[#414b5c]">
              <NoResultsArt className="h-32 w-auto" />
              <p className="max-w-sm">No jobs matched your current search. Try a broader keyword or clear the search field.</p>
              {query ? (
                <button type="button" onClick={() => setQuery("")} className="crp-btn-secondary px-5 py-2.5 text-sm">
                  Clear search
                </button>
              ) : null}
            </div>
          )}
        </div>

        {!compact && (
          <div className="mt-6 rounded-2xl border border-[#cfd7f0] bg-[#eceffa] p-5 text-sm text-[#414b5c]">
            <p className="font-bold text-[#2c3275]">Stage-aware ranking is enabled.</p>
            <p className="mt-1">
              Freshers see internships and entry-level roles first, while experienced users see full-time jobs ranked against their resume.
            </p>
            <p className="mt-1.5 text-xs text-[#596377]">
              Live listings are pulled from Adzuna when keys are configured, then merged with your saved jobs and bundled fallback listings.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
