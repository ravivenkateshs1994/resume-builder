/**
 * Jooble job search provider.
 *
 * Docs: https://help.jooble.org/en/support/solutions/articles/60001448238-rest-api-documentation
 *
 * Request:  POST https://{JOOBLE_API_HOST|jooble.org}/api/{JOOBLE_API_KEY}   (Content-Type: application/json)
 *           body { keywords, location, page, ResultOnPage }   (keywords and location are required)
 * Response: { totalCount, jobs: [{ title, location, snippet, salary, source, type, link, company, updated, id }] }
 * Errors:   403 invalid/missing key, 404 unknown endpoint, 429 daily limit exceeded.
 *
 * Notes:
 *  - Each Jooble domain needs its own key. A jooble.org key only returns US listings; for another
 *    country use that country's key and set JOOBLE_API_HOST (for example in.jooble.org).
 *  - The free plan allows 100 requests per day per key (resets at midnight UTC), so results are cached
 *    and requests stop once a soft daily budget is used or a 429 comes back.
 *  - The API key is part of the URL path, so the URL is never logged or put in error messages.
 *  - Jooble has no experience-level filter, so the career stage only shapes the default keywords.
 *  - `snippet` is a short HTML excerpt, not the full description.
 *  - Job ids can exceed Number.MAX_SAFE_INTEGER, so the external id is taken from the link text.
 *  - `updated` is an ISO timestamp without a timezone (UTC) and with 7 fractional digits.
 */

import type { CareerStage } from "@/types/careerStage";
import type { JobEmploymentType, JobExperienceLevel, JobListing, JobPersona } from "@/types/jobs";

interface JoobleJobRecord {
  id?: string | number;
  title?: string;
  location?: string;
  snippet?: string;
  salary?: string;
  source?: string;
  type?: string;
  link?: string;
  company?: string;
  updated?: string;
}

interface JoobleSearchResponse {
  totalCount?: number;
  jobs?: JoobleJobRecord[];
}

export interface JoobleSearchOptions {
  query?: string;
  location?: string;
  careerStage?: CareerStage | string | null;
  limit?: number;
}

const DEFAULT_API_HOST = "jooble.org";
const REQUEST_TIMEOUT_MS = 8_000;
const CACHE_TTL_MS = 15 * 60 * 1000;
const CACHE_MAX_ENTRIES = 50;
/** Free plan is 100 requests/day per key; keep headroom for restarts that reset the in-memory counter. */
const DEFAULT_DAILY_REQUEST_BUDGET = 90;

const cache = new Map<string, { at: number; jobs: JobListing[] }>();
let usage = { day: "", count: 0 };
let blockedUntil = 0;

function resolveApiHost(): string {
  const host = clean(process.env.JOOBLE_API_HOST).toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  // Only ever send the key to a Jooble domain.
  return /^([a-z0-9-]+\.)*jooble\.org$/.test(host) ? host : DEFAULT_API_HOST;
}

function dailyBudget(): number {
  const configured = Number.parseInt(clean(process.env.JOOBLE_DAILY_REQUEST_LIMIT), 10);
  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_DAILY_REQUEST_BUDGET;
}

function nextUtcMidnight(now: number): number {
  const date = new Date(now);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1);
}

/** Returns true when a request may be sent, and counts it against today's budget. */
function reserveRequest(): boolean {
  const now = Date.now();
  if (now < blockedUntil) return false;
  const day = new Date(now).toISOString().slice(0, 10);
  if (usage.day !== day) usage = { day, count: 0 };
  if (usage.count >= dailyBudget()) return false;
  usage.count += 1;
  return true;
}

function clean(value?: string | null): string {
  return (value ?? "").trim();
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function hashString(value: string): string {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

function resolveExternalId(record: JoobleJobRecord, link: string): string {
  const fromLink = link.match(/\/(?:desc|away|jdp)\/(-?\d+)/)?.[1];
  if (fromLink) return fromLink;
  if (record.id !== undefined && record.id !== null && String(record.id).trim()) return String(record.id).trim();
  return hashString(link);
}

function inferEmploymentType(title: string, snippet: string, type: string): JobEmploymentType {
  const text = `${title} ${type}`.toLowerCase();
  const body = snippet.toLowerCase();
  if (/\b(intern|internship)\b/.test(text) || /\b(internship)\b/.test(body)) return "internship";
  if (/\b(apprentice|apprenticeship)\b/.test(text)) return "apprenticeship";
  if (/\b(trainee|graduate programme|graduate program)\b/.test(text)) return "trainee";
  if (/\bpart[\s-]?time\b/.test(text)) return "part_time";
  if (/\b(contract|temporary|freelance)\b/.test(text)) return "contract";
  return "full_time";
}

function inferExperienceLevel(title: string, snippet: string, employmentType: JobEmploymentType): JobExperienceLevel {
  if (employmentType === "internship" || employmentType === "apprenticeship" || employmentType === "trainee") return "entry";
  const text = `${title} ${snippet}`.toLowerCase();
  if (/\b(manager|head of|director)\b/.test(title.toLowerCase())) return "manager";
  if (/\b(lead|staff|principal|architect)\b/.test(title.toLowerCase())) return "lead";
  if (/\b(senior|sr\.?)\b/.test(text)) return "senior";
  if (/\b(junior|jr\.?|associate|assistant|entry level|graduate|fresher)\b/.test(text)) return "junior";
  if (/\b(mid|intermediate)\b/.test(text)) return "mid";
  return employmentType === "full_time" ? "junior" : "entry";
}

const YEARS_BY_LEVEL: Record<JobExperienceLevel, [number, number]> = {
  entry: [0, 1],
  junior: [1, 2],
  mid: [3, 5],
  senior: [5, 8],
  lead: [7, 12],
  manager: [10, 15],
};

function inferBestForStage(experienceLevel: JobExperienceLevel, employmentType: JobEmploymentType): JobPersona[] {
  const fresher = employmentType === "internship" || employmentType === "apprenticeship" || employmentType === "trainee" || experienceLevel === "entry" || experienceLevel === "junior";
  const experienced = employmentType === "full_time" || employmentType === "contract" || ["mid", "senior", "lead", "manager"].includes(experienceLevel);
  const stages = new Set<JobPersona>();
  if (fresher) stages.add("FRESHER");
  if (experienced) stages.add("EXPERIENCED");
  if (!stages.size) stages.add("EXPERIENCED");
  return [...stages];
}

function inferRemote(location: string, text: string): boolean {
  return /\b(remote|work from home|wfh|telecommute)\b/i.test(`${location} ${text}`);
}

function extractSkills(text: string): string[] {
  const haystack = text.toLowerCase();
  const dictionary = [
    "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Python",
    "SQL", "PostgreSQL", "MySQL", "MongoDB", "AWS", "GCP", "Azure", "Docker",
    "Kubernetes", "Terraform", "HTML", "CSS", "Tailwind", "Git", "Testing",
    "Automation", "Cypress", "Playwright", "Jest", "REST", "GraphQL", "Excel",
    "Tableau", "Power BI", "Figma", "UI/UX", "Communication", "Leadership",
    "Project Management", "Machine Learning", "Data Analysis", "Cloud", "Linux",
    "CI/CD", "Agile", "Scrum", "Java", "Kotlin", "Swift", "Rust", "C#", ".NET",
    "Ruby", "PHP", "Django", "Flask", "Spring Boot",
  ];

  return [
    ...new Set(
      dictionary.filter((skill) => {
        const s = skill.toLowerCase();
        if (s === "rest") return /\brest\b/.test(haystack);
        if (s === "ui/ux") return /\bui\/ux\b|\buser experience\b|\buser interface\b/.test(haystack);
        if (s === "ci/cd") return /\bci\/cd\b|\bcontinuous integration\b/.test(haystack);
        if (s === "next.js") return /\bnext\.js\b|\bnextjs\b/.test(haystack);
        if (s === "node.js") return /\bnode\.js\b|\bnodejs\b/.test(haystack);
        return new RegExp(`(^|[^a-z0-9])${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9])`, "i").test(haystack);
      })
    ),
  ];
}

function parseSalary(raw?: string): { min: number | null; max: number | null; currency: string | null } {
  const text = clean(raw);
  if (!text) return { min: null, max: null, currency: null };

  // Documented format is "{min} - {max} {currency}" (e.g. "17,600 UAH"); live data also has "$130k".
  const amounts = [...text.matchAll(/(\d[\d,]*(?:\.\d+)?)(?:\s?([kK])(?![a-zA-Z]))?/g)]
    .map((match) => Number(match[1].replace(/,/g, "")) * (match[2] ? 1000 : 1))
    .filter((value) => Number.isFinite(value) && value >= 1000);
  if (!amounts.length) return { min: null, max: null, currency: null };

  const code = text.match(/\b[A-Z]{3}\b/)?.[0];
  const symbol = text.includes("£") ? "GBP" : text.includes("€") ? "EUR" : text.includes("₹") ? "INR" : text.includes("$") ? "USD" : null;
  return { min: Math.min(...amounts), max: Math.max(...amounts), currency: code ?? symbol };
}

/** Jooble timestamps have no timezone (UTC) and 7 fractional digits; normalise before parsing. */
function parseUpdated(value: string): string | null {
  const text = clean(value);
  if (!text) return null;
  const normalized = /(?:z|[+-]\d{2}:?\d{2})$/i.test(text)
    ? text
    : `${text.replace(/(\.\d{3})\d+$/, "$1")}Z`;
  const time = Date.parse(normalized);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

function buildKeywords(options: JoobleSearchOptions): string {
  const candidateQuery = clean(options.query);
  if (candidateQuery) return candidateQuery;
  return options.careerStage === "EXPERIENCED" ? "software engineer developer" : "internship graduate entry level";
}

function mapJoobleJob(record: JoobleJobRecord, fallbackStage: JobPersona): JobListing | null {
  const link = clean(record.link);
  const title = stripHtml(clean(record.title));
  const company = clean(record.company) || clean(record.source);
  const description = stripHtml(clean(record.snippet));
  if (!link || !title || !company || !description) return null;

  const rawLocation = stripHtml(clean(record.location));
  const type = clean(record.type);
  const employmentType = inferEmploymentType(title, description, type);
  const experienceLevel = inferExperienceLevel(title, description, employmentType);
  const [minYears, maxYears] = YEARS_BY_LEVEL[experienceLevel];
  const remote = inferRemote(rawLocation, `${title} ${description}`);
  const salary = parseSalary(record.salary);
  const bestForStage = inferBestForStage(experienceLevel, employmentType);
  const externalId = resolveExternalId(record, link);
  const postedAt = parseUpdated(record.updated ?? "") ?? new Date().toISOString();

  return {
    id: `jooble-${externalId}`,
    source: "jooble",
    externalId,
    title,
    company,
    location: rawLocation || "Remote",
    remote,
    employmentType,
    experienceLevel,
    minYearsExperience: minYears,
    maxYearsExperience: maxYears,
    description,
    applyUrl: link,
    skills: extractSkills(`${title} ${description}`),
    preferredSkills: [],
    tags: [...new Set([type, employmentType, rawLocation].map(clean).filter(Boolean))],
    postedAt,
    salaryMin: salary.min,
    salaryMax: salary.max,
    currency: salary.currency,
    bestForStage: bestForStage.length ? bestForStage : [fallbackStage],
    featured: false,
  };
}

export function canUseJooble(): boolean {
  return Boolean(clean(process.env.JOOBLE_API_KEY));
}

export async function fetchJoobleJobListings(options: JoobleSearchOptions): Promise<JobListing[]> {
  const apiKey = clean(process.env.JOOBLE_API_KEY);
  if (!apiKey) return [];

  const keywords = buildKeywords(options);
  const location = clean(options.location);
  const limit = Math.max(10, Math.min(options.limit ?? 20, 50));
  const stage: JobPersona = options.careerStage === "EXPERIENCED" ? "EXPERIENCED" : "FRESHER";

  const cacheKey = `${keywords.toLowerCase()}|${location.toLowerCase()}|${stage}|${limit}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.jobs;

  if (!reserveRequest()) return [];

  let response: Response;
  try {
    response = await fetch(`https://${resolveApiHost()}/api/${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ keywords, location, page: "1", ResultOnPage: limit }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    console.error("[Jooble] Network error:", error instanceof Error ? error.message : "request failed");
    return [];
  }

  if (!response.ok) {
    if (response.status === 429) {
      // Daily limit exceeded: stop calling until the quota resets at midnight UTC.
      blockedUntil = nextUtcMidnight(Date.now());
    }
    console.error(`[Jooble] API error ${response.status}`);
    return [];
  }

  const payload = (await response.json().catch(() => null)) as JoobleSearchResponse | null;
  const records = payload?.jobs;
  const jobs = Array.isArray(records)
    ? records.map((record) => mapJoobleJob(record, stage)).filter((item): item is JobListing => Boolean(item))
    : [];

  if (jobs.length) {
    if (cache.size >= CACHE_MAX_ENTRIES) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined) cache.delete(oldest);
    }
    cache.set(cacheKey, { at: Date.now(), jobs });
  }
  return jobs;
}
