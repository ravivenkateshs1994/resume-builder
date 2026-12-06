"use client";

export const dynamic = "force-dynamic";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  BrainCircuit,
  Briefcase,
  Code2,
  ChevronDown,
  ChevronUp,
  FileText,
  GraduationCap,
  Loader2,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Trophy,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { parseResumeFile } from "@/lib/resumeFileParser";
import { useResumeStore } from "@/store/resumeStore";
import { useAnalysisStore } from "@/store/analysisStore";
import type { SavedAnalysisRecord } from "@/types/analysis";
import type { ResumeData } from "@/types/resume";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import Link from "next/link";
import { AuthGateCard } from "@/components/AuthGateCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ScoreBar, ScoreRing } from "@/components/ui/ScoreViz";

// Types

interface LearningResource {
  title: string;
  type: "course" | "video" | "docs" | "book" | "practice";
  platform: string;
  searchQuery: string;
}

interface Gap {
  id: string;
  category: string;
  item: string;
  importance: "high" | "medium" | "low";
  context: string;
  learningResources: LearningResource[];
  practicalPlan?: string[];
}

interface GapResult {
  overallScore?: number;
  atsCompatibilityScore?: number;
  jobMatchScore?: number;
  recruiterAppealScore?: number;
  atsScore: number;
  keywordScore: number;
  sectionScore: number;
  experienceScore: number;
  qualityScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  issues: string[];
  recommendations: string[];
  analysisSummary: string;
  matchScore: number;
  matchSummary: string;
  gaps: Gap[];
}

type GapStatus = "unknown" | "known" | "learning";

const DEFAULT_SAMPLE_ROLE = "Frontend Engineer";

function generateSampleJobDescription(inputRole?: string): string {
  const role = (inputRole || DEFAULT_SAMPLE_ROLE).trim();
  const roleKey = role.toLowerCase();

  if (roleKey.includes("frontend") || roleKey.includes("front end")) {
    return `We are hiring a ${role} with strong React, TypeScript, and Next.js experience. Candidates should be comfortable building responsive UI systems, collaborating with product and design, improving performance, and writing maintainable component architecture. Experience with testing, accessibility, and API integration is preferred.`;
  }

  if (roleKey.includes("backend") || roleKey.includes("back end")) {
    return `We are hiring a ${role} with strong Node.js, API design, and cloud deployment experience. Candidates should be comfortable designing scalable services, optimizing databases, implementing authentication and observability, and collaborating with frontend and DevOps teams. Experience with distributed systems, testing, and CI/CD is preferred.`;
  }

  if (roleKey.includes("full stack") || roleKey.includes("fullstack")) {
    return `We are hiring a ${role} with strong experience across React, TypeScript, Node.js, and modern cloud platforms. Candidates should be comfortable building end-to-end product features, designing APIs, integrating databases, and shipping performant user experiences. Experience with testing, system design, and CI/CD is preferred.`;
  }

  if (roleKey.includes("data") && roleKey.includes("analyst")) {
    return `We are hiring a ${role} with strong SQL, Excel, and BI dashboarding skills. Candidates should be comfortable defining KPIs, building reliable reports, analyzing trends, and presenting insights to cross-functional stakeholders. Experience with Python, experimentation analysis, and data storytelling is preferred.`;
  }

  if (roleKey.includes("data") && roleKey.includes("scientist")) {
    return `We are hiring a ${role} with strong Python, statistics, and machine learning experience. Candidates should be comfortable building predictive models, conducting experiments, preparing datasets, and communicating findings to product and business teams. Experience with MLOps, feature engineering, and cloud ML workflows is preferred.`;
  }

  if (roleKey.includes("product manager") || roleKey.includes("product owner")) {
    return `We are hiring a ${role} who can drive product strategy from discovery to launch. Candidates should be comfortable writing PRDs, prioritizing roadmaps, defining success metrics, and partnering with design, engineering, and go-to-market teams. Experience with user research, experimentation, and stakeholder management is preferred.`;
  }

  if (roleKey.includes("designer") || roleKey.includes("ux") || roleKey.includes("ui")) {
    return `We are hiring a ${role} with strong UX thinking, interaction design, and visual design skills. Candidates should be comfortable leading user research, building wireframes and high-fidelity prototypes, collaborating with product and engineering, and maintaining design systems. Experience with accessibility and usability testing is preferred.`;
  }

  if (roleKey.includes("devops") || roleKey.includes("site reliability") || roleKey.includes("sre")) {
    return `We are hiring a ${role} with strong cloud infrastructure, CI/CD, and observability experience. Candidates should be comfortable automating deployments, managing Kubernetes or containerized workloads, improving reliability, and strengthening incident response practices. Experience with security hardening and performance tuning is preferred.`;
  }

  if (roleKey.includes("qa") || roleKey.includes("quality assurance") || roleKey.includes("test engineer")) {
    return `We are hiring a ${role} with strong manual and automation testing experience. Candidates should be comfortable building test plans, writing API and UI automation suites, validating release quality, and partnering closely with developers throughout the SDLC. Experience with performance testing and CI integration is preferred.`;
  }

  if (roleKey.includes("marketing")) {
    return `We are hiring a ${role} with strong campaign strategy, analytics, and cross-channel execution skills. Candidates should be comfortable planning and running growth campaigns, optimizing funnels, collaborating with content and product teams, and presenting performance insights. Experience with lifecycle marketing and A/B testing is preferred.`;
  }

  return `We are hiring a ${role} who can drive measurable outcomes in a cross-functional environment. Candidates should be comfortable owning projects end-to-end, collaborating with stakeholders, using data to guide decisions, and communicating clearly across teams. Experience with modern tools, process improvement, and execution at scale is preferred.`;
}

// Helpers

function platformUrl(resource: LearningResource): string {
  const q = encodeURIComponent(resource.searchQuery);
  switch (resource.platform.toLowerCase()) {
    case "youtube":
      return `https://www.youtube.com/results?search_query=${q}`;
    case "coursera":
      return `https://www.coursera.org/search?query=${q}`;
    case "udemy":
      return `https://www.udemy.com/courses/search/?src=ukw&q=${q}`;
    case "edx":
      return `https://www.edx.org/search?q=${q}`;
    case "leetcode":
      return `https://leetcode.com/problemset/all/?search=${q}`;
    case "official docs":
    default:
      return `https://www.google.com/search?q=${q}`;
  }
}

const resourceIcon: Record<LearningResource["type"], LucideIcon> = {
  course: GraduationCap,
  video: PlayCircle,
  docs: FileText,
  book: BookOpen,
  practice: Code2,
};

const importanceColor: Record<string, string> = {
  high: "bg-[#f8efea] text-[#733724] border-[#e5cfc2]",
  medium: "bg-[#faf4e4] text-[#664e14] border-[#e6d7b3]",
  low: "bg-[#f2f0ea] text-[#414b5c] border-[#dedad0]",
};

const categoryIcon: Record<string, LucideIcon> = {
  "Technical Skill": Wrench,
  "Soft Skill": BrainCircuit,
  "Tool/Platform": Code2,
  Certification: Trophy,
  "Domain Knowledge": BookOpen,
  Experience: Briefcase,
};

export default function AnalysisWorkspacePage() {
  const { resumeData, uploadedResume, setUploadedResume } = useResumeStore();
  const { pendingAnalysis, setPendingAnalysis } = useAnalysisStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [jobDescription, setJobDescription] = useState(resumeData.jobDescription || "");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<GapResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resumeUploadError, setResumeUploadError] = useState<string | null>(null);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [generatingSampleJD, setGeneratingSampleJD] = useState(false);

  const resultsRef = useRef<HTMLElement | null>(null);
  const optimizedRef = useRef<HTMLDivElement | null>(null);
  const [optimizedHtml, setOptimizedHtml] = useState<string | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  const router = useRouter();

  const [savedResumes, setSavedResumes] = useState<{ id: string; title?: string; createdAt: string; resumeData: ResumeData }[] | null>(null);
  const [loadingSavedResumes, setLoadingSavedResumes] = useState(false);
  const [showSavedList, setShowSavedList] = useState(false);
  const [savedFilter, setSavedFilter] = useState("");
  const [previewResume, setPreviewResume] = useState<{ id: string; title?: string; createdAt: string; resumeData: ResumeData } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);

  const [gapStatus, setGapStatus] = useState<Record<string, GapStatus>>({});
  const [expandedResources, setExpandedResources] = useState<Record<string, boolean>>({});
  const [statusAnnouncement, setStatusAnnouncement] = useState("");
  const { accessToken, isLoggedIn, authReady } = useSupabaseAuth();

  const activeResumeData = uploadedResume?.resumeData ?? resumeData;
  
  const hasActiveResume = Boolean(activeResumeData && (activeResumeData.personalInfo?.fullName || activeResumeData.skills?.length));
  const usingUploadedResume = Boolean(uploadedResume);
  const roleForSampleJD = activeResumeData?.targetRole || activeResumeData?.personalInfo?.jobTitle || resumeData.targetRole || resumeData.personalInfo?.jobTitle || DEFAULT_SAMPLE_ROLE;

  // Load saved resumes for users who are signed in so they can pick one for analysis
  useEffect(() => {
    let cancelled = false;
    if (!accessToken) {
      setSavedResumes(null);
      return;
    }
    setLoadingSavedResumes(true);
    (async () => {
      try {
        const res = await fetch("/api/cloud/resumes", { headers: { Authorization: `Bearer ${accessToken}` } });
        if (!res.ok) {
          setSavedResumes([]);
          return;
        }
        const json = await res.json();
        if (cancelled) return;
        setSavedResumes(Array.isArray(json.resumes) ? json.resumes : []);
      } catch {
        if (!cancelled) setSavedResumes([]);
      } finally {
        if (!cancelled) setLoadingSavedResumes(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  // Track whether the viewport is mobile-sized so the saved-resumes control
  // can render as a bottom-sheet on phones instead of an absolute popover.
  useEffect(() => {
    function update() {
      setIsMobileView(window.innerWidth < 768);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Close saved list with Escape key for accessibility
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && showSavedList) setShowSavedList(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showSavedList]);

  function selectSavedResume(item: { id: string; title?: string; createdAt: string; resumeData: ResumeData }) {
    setUploadedResume({ label: item.title || `Saved - ${new Date(item.createdAt).toLocaleDateString()}`, resumeData: item.resumeData });
    setResult(null);
    setGapStatus({});
    setExpandedResources({});
    setShowSavedList(false);
  }


  // cloud history UI has been removed; server-side saving still occurs

  // Restore an analysis passed from the Dashboard via in-memory store (no localStorage)
  useEffect(() => {
    if (!pendingAnalysis) return;
    try {
      // uploadedResume may already be set by the Dashboard when navigating
      if (pendingAnalysis) {
        if (uploadedResume == null && pendingAnalysis) {
          // nothing to do; uploadedResume should be set concurrently by dashboard
        }
        if (pendingAnalysis.jobDescription) setJobDescription(pendingAnalysis.jobDescription);
        if (pendingAnalysis.result) setResult(pendingAnalysis.result as GapResult);
        setError(null);
        setResumeUploadError(null);
        setGapStatus({});
        setExpandedResources({});
      }
    } catch {
      // ignore
    } finally {
      setPendingAnalysis(null);
    }
  }, [pendingAnalysis, uploadedResume, setPendingAnalysis]);
  async function saveAnalysisToCloud(record: Omit<SavedAnalysisRecord, "id" | "createdAt">) {
    if (!accessToken) return;
    const res = await fetch("/api/cloud/analysis", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(record),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload?.error || "Failed to save cloud analysis.");
    // cloud history UI removed; no local state update needed here
    return payload.analysis as SavedAnalysisRecord;
  }

  function openResumePicker() {
    fileInputRef.current?.click();
  }

  async function generateAiSampleJD() {
    setGeneratingSampleJD(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          field: "sample-jd",
          role: roleForSampleJD,
          resumeData: activeResumeData,
        }),
      });

      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || "Failed to generate sample JD.");

      const sampleJD = (payload?.result || "").trim();
      if (!sampleJD) throw new Error("AI returned an empty sample JD.");
      setJobDescription(sampleJD);
    } catch (e) {
      setJobDescription(generateSampleJobDescription(roleForSampleJD));
      setError(e instanceof Error ? `${e.message} Loaded a fallback sample JD for now.` : "AI generation failed. Loaded a fallback sample JD.");
    } finally {
      setGeneratingSampleJD(false);
    }
  }

  async function analyze() {
    if (!jobDescription.trim()) return;
    if (!hasActiveResume) {
      setError("Upload a PDF or DOCX resume first, or build a resume in the app.");
      return;
    }

    setAnalyzing(true);
    setError(null);
    setResult(null);
    setGapStatus({});
    setExpandedResources({});

    try {
      const res = await fetch("/api/gap-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeData: activeResumeData, jobDescription }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Analysis failed");
      const data: GapResult = await res.json();
      setResult(data);
      // Clear any previous optimization state when a new analysis arrives
      setOptimizedHtml(null);
      const localRecord = {
        targetRole: roleForSampleJD,
        jobDescription,
        resumeSnapshot: activeResumeData,
        result: data,
      };
      // no local analysis history: analysis are saved directly to cloud when logged in
      try {
        await saveAnalysisToCloud(localRecord);
      } catch (cloudSaveError) {
        setError(
          cloudSaveError instanceof Error
            ? `Analysis complete, but cloud save failed: ${cloudSaveError.message}`
            : "Analysis complete, but cloud save failed."
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setAnalyzing(false);
    }
  }

  // Auto-scroll to results when analysis completes. Retry until the element has layout
  useEffect(() => {
    if (!result || analyzing) return;

    let attempts = 0;
    const maxAttempts = 14;

    const findScrollableParent = (node: HTMLElement | null): HTMLElement | null => {
      let parent = node?.parentElement ?? null;
      while (parent && parent !== document.body) {
        const style = getComputedStyle(parent);
        const overflowY = style.overflowY;
        if ((overflowY === "auto" || overflowY === "scroll") && parent.scrollHeight > parent.clientHeight) return parent;
        parent = parent.parentElement;
      }
      return (document.scrollingElement as HTMLElement) || document.documentElement;
    };

    const tryScroll = () => {
      const el = resultsRef.current;
      if (el && document.body.contains(el)) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 0 || rect.width > 0) {
          try {
            // Primary attempt: native scrollIntoView
            el.scrollIntoView({ behavior: "smooth", block: "start" });

            // Fallback: attempt to scroll the nearest scrollable ancestor or window
            const scroller = findScrollableParent(el);
            if (scroller && scroller !== (document.scrollingElement as HTMLElement)) {
              // Compute offset of el relative to scroller
              let offset = 0;
              let node: HTMLElement | null = el as HTMLElement;
              while (node && node !== scroller && node.offsetParent) {
                offset += node.offsetTop;
                node = node.offsetParent as HTMLElement | null;
              }
              scroller.scrollTo({ top: Math.max(0, offset - 72), behavior: "smooth" });
            } else {
              window.scrollTo({ top: window.scrollY + rect.top - 72, behavior: "smooth" });
            }
            return;
          } catch {
            // fallthrough to retry
          }
        }
      }
      attempts += 1;
      if (attempts < maxAttempts) {
        setTimeout(tryScroll, 120);
      }
    };

    // initial delay to allow React/ScrollReveal to mount and animate
    setTimeout(tryScroll, 120);
  }, [result, analyzing]);

  async function optimizeResume() {
    if (!hasActiveResume) {
      setError("Upload a resume or use the in-app draft before optimizing.");
      return;
    }
    setOptimizing(true);
    setError(null);
    setOptimizedHtml(null);
    try {
      // Build a simple HTML content blob from the resume to send to the optimizer
      const bullets: string[] = [];
      if (activeResumeData.summary) bullets.push(activeResumeData.summary);
      if (activeResumeData.workExperience?.length) {
        activeResumeData.workExperience.forEach((we) => {
          bullets.push((we.description || "").replace(/<[^>]+>/g, "\n"));
        });
      }
      if (activeResumeData.skills?.length) bullets.push(activeResumeData.skills.join(", "));

      const htmlContent = `<ul>${bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`;

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field: "optimize", resumeData: activeResumeData, htmlContent }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Optimization failed");
      const payload = await res.json();
      const resultHtml = payload?.resultHtml || payload?.result || null;
      if (!resultHtml) throw new Error("AI returned no optimized content.");
      setOptimizedHtml(resultHtml as string);
      setTimeout(() => optimizedRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Optimization failed.");
    } finally {
      setOptimizing(false);
    }
  }

  function applyOptimizedToBuilder() {
    if (!optimizedHtml) return;
    const newResume = { ...activeResumeData } as typeof activeResumeData;
    if (newResume.workExperience?.length) {
      // Apply the optimized HTML to the first work experience description as a simple MVP
      const copy = newResume.workExperience.map((we, i) => (i === 0 ? { ...we, description: optimizedHtml } : we));
      newResume.workExperience = copy;
    } else {
      newResume.summary = optimizedHtml.replace(/<[^>]+>/g, " ");
    }
    setUploadedResume({ label: "Optimized resume", resumeData: newResume });
    router.push("/create?step=preview");
  }

  async function handleResumeUpload(file: File) {
    setResumeUploadError(null);
    setError(null);
    setResult(null);
    setGapStatus({});
    setExpandedResources({});
    setResumeUploading(true);

    try {
      const parsedResume = await parseResumeFile(file);
      setUploadedResume({
        label: file.name,
        resumeData: parsedResume,
      });
    } catch (uploadError) {
      setResumeUploadError(uploadError instanceof Error ? uploadError.message : "Failed to read the file.");
    } finally {
      setResumeUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function setStatus(id: string, status: GapStatus) {
    setGapStatus((prev) => ({ ...prev, [id]: status }));
    if (status === "learning") setExpandedResources((prev) => ({ ...prev, [id]: true }));
    setStatusAnnouncement(`Skill marked as ${status}.`);
    setTimeout(() => setStatusAnnouncement(""), 2000);
  }

  function toggleResources(id: string) {
    setExpandedResources((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  // previously-supported cloud history restore/delete functions removed

  if (authReady && !isLoggedIn) {
    return (
      <div className="crp-shell flex min-h-[calc(100vh-140px)] items-center justify-center overflow-x-hidden bg-[#faf9f6] px-4 py-8 text-sm sm:px-6 md:text-base">
        <AuthGateCard
          sample="report"
          title="Sign in to analyze gaps"
          description="This workspace uses your saved resume data to generate a role-specific breakdown. Sign in to continue."
        />
      </div>
    );
  }

  return (
    <main className="crp-shell min-h-screen overflow-x-hidden bg-[#faf9f6] text-sm text-[#181d27] md:text-base">
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {statusAnnouncement}
      </div>

      {/* ── Architectural Workspace Masthead + Live Context Ledger ─────────── */}
      <section className="border-b border-[#dedad0] bg-[#faf9f6]">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
          <ScrollReveal delayMs={40}>
            <div className="grid gap-8 xl:grid-cols-12 xl:items-end">
              <div className="xl:col-span-7">
                <span className="crp-badge">Analysis Workspace</span>
                <h1 className="font-editorial mt-4 max-w-3xl text-3xl font-bold leading-[1.08] tracking-tight text-[#181d27] sm:text-5xl">
                  Analyze the role gap before rewriting your resume.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#414b5c]">
                  Upload your resume, paste the target job description, and get a focused read on missing skills, weak proof points, and the next edits worth making.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    hasActiveResume ? "Resume loaded" : "Resume required",
                    jobDescription.trim() ? "Job description ready" : "Paste target role",
                    result ? "Analysis available" : "Awaiting analysis",
                  ].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#1b543f]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="xl:col-span-5">
                <div className="overflow-hidden rounded-3xl border border-[#cfd7f0] bg-white shadow-xs">
                  <div className="flex items-center justify-between gap-3 border-b border-[#cfd7f0] bg-[#eceffa] px-5 py-3.5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#2c3275]">Workspace status</p>
                      <h2 className="font-editorial mt-0.5 text-xl font-bold tracking-tight text-[#181d27]">Live analysis context</h2>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#cfd7f0] bg-white text-[#2c3275]">
                      <Sparkles className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="divide-y divide-[#e2dfd7]">
                    <div className="p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#596377]">Resume source</p>
                      <p className="mt-1 text-sm font-bold text-[#181d27]">
                        {hasActiveResume
                          ? usingUploadedResume
                            ? uploadedResume?.resumeData?.personalInfo?.fullName || uploadedResume?.label || "Uploaded resume"
                            : resumeData.personalInfo.fullName || "In-app resume"
                          : "No resume selected"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#414b5c]">
                        {hasActiveResume
                          ? "The current resume will be compared against the role requirements below."
                          : "Upload a PDF or DOCX, or use the current in-app draft before running analysis."}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 divide-x divide-[#e2dfd7] bg-[#faf9f6]">
                      {[
                        { label: "Input quality", value: jobDescription.trim() ? "Ready" : "Waiting" },
                        { label: "Resume state", value: hasActiveResume ? "Loaded" : "Missing" },
                        { label: "Output", value: result ? "Generated" : "Pending" },
                      ].map((item) => (
                        <div key={item.label} className="p-3">
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">{item.label}</p>
                          <p className="mt-1 text-xs font-bold text-[#181d27] sm:text-sm">{item.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-[#e8f3ee] p-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#1b543f]">
                        <ShieldCheck className="h-4 w-4" />
                        Sharper inputs create sharper results
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#414b5c]">
                        Paste the full job description whenever possible so the analyzer can compare vocabulary, scope, and expected outcomes more accurately.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-24 pt-8 sm:px-6">
        {/* ── Dual-Pane Input & Execution Desk ────────────────────────────── */}
        <ScrollReveal delayMs={80}>
          <section className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white shadow-[0_18px_48px_-32px_rgba(24,29,39,0.1)]">
            <div className="grid divide-y divide-[#dedad0] xl:grid-cols-[1.15fr_0.85fr] xl:divide-x xl:divide-y-0">
              {/* Left Input Sheet */}
              <div className="space-y-5 p-5 md:p-7">
                <div className="flex flex-col gap-3 rounded-2xl border border-[#dedad0] bg-[#faf9f6] p-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#596377]">Resume source</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      {hasActiveResume ? (
                        <div className="flex min-w-0 items-center gap-2 font-semibold text-[#181d27]">
                          <div className="rounded-lg border border-[#cfd7f0] bg-[#eceffa] p-1.5">
                            <FileText className="h-4 w-4 text-[#2c3275]" />
                          </div>
                          <span className="max-w-[220px] truncate sm:max-w-[440px]">
                            {usingUploadedResume
                              ? uploadedResume?.resumeData?.personalInfo?.fullName || uploadedResume?.label || "Uploaded Resume"
                              : resumeData.personalInfo.fullName || "In-app Resume"}
                          </span>
                        </div>
                      ) : (
                        <p className="text-sm font-bold uppercase tracking-tight text-[#596377]">No resume selected</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={openResumePicker}
                      disabled={resumeUploading || analyzing}
                      className={
                        hasActiveResume
                          ? "crp-btn-secondary py-2 px-4 text-xs sm:text-sm disabled:opacity-50"
                          : "crp-btn-primary py-2 px-4 text-xs sm:text-sm disabled:opacity-50"
                      }
                    >
                      {resumeUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Parsing...
                        </>
                      ) : hasActiveResume ? (
                        "Change resume"
                      ) : (
                        "Upload existing resume"
                      )}
                    </button>

                    {usingUploadedResume && (
                      <button
                        type="button"
                        onClick={() => {
                          setUploadedResume(null);
                          setResumeUploadError(null);
                          setResult(null);
                          setGapStatus({});
                          setExpandedResources({});
                        }}
                        className="text-xs font-semibold text-[#3e3bb8] transition-colors hover:underline"
                      >
                        Use app draft
                      </button>
                    )}

                    {accessToken && (
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowSavedList((s) => !s)}
                          aria-haspopup="menu"
                          aria-expanded={showSavedList}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#dedad0] bg-white px-3 py-2 text-xs font-semibold text-[#181d27] hover:bg-[#eceffa]"
                        >
                          Saved resumes
                          <ChevronDown className="h-3.5 w-3.5 text-[#596377]" />
                        </button>

                        {showSavedList && (
                          isMobileView ? (
                            <div className="z-50 mt-2 max-h-[60vh] w-full overflow-auto rounded-2xl border border-[#dedad0] bg-white p-3 text-sm text-[#181d27] shadow-xl">
                              <div className="mb-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-sm font-bold">Saved resumes</h4>
                                  <span className="text-xs text-[#596377]">{savedResumes?.length ?? 0}</span>
                                </div>
                                <input
                                  aria-label="Filter saved resumes"
                                  placeholder="Filter by name or title"
                                  value={savedFilter}
                                  onChange={(e) => setSavedFilter(e.target.value)}
                                  className="ml-2 w-44 rounded-lg border border-[#cbc7bc] bg-white px-2.5 py-1 text-xs text-[#181d27]"
                                />
                              </div>

                              {loadingSavedResumes ? (
                                <div className="py-4 text-center text-[#596377]">Loading saved resumes...</div>
                              ) : savedResumes && savedResumes.length ? (
                                <div className="space-y-2">
                                  {savedResumes
                                    .filter((r) => {
                                      const q = savedFilter.trim().toLowerCase();
                                      if (!q) return true;
                                      const name = (r.title || r.resumeData.personalInfo?.fullName || "").toLowerCase();
                                      const job = (r.resumeData.personalInfo?.jobTitle || "").toLowerCase();
                                      const skills = (r.resumeData.skills || []).join(" ").toLowerCase();
                                      return name.includes(q) || job.includes(q) || skills.includes(q);
                                    })
                                    .map((r) => {
                                      const displayName = r.title || r.resumeData.personalInfo?.fullName || r.id;
                                      const jobTitle = r.resumeData.personalInfo?.jobTitle || "";
                                      const initials = (displayName || "")
                                        .split(" ")
                                        .filter(Boolean)
                                        .slice(0, 2)
                                        .map((s) => s[0]?.toUpperCase())
                                        .join("") || "—";
                                      return (
                                        <div key={r.id} className="flex items-start gap-3 rounded-xl border border-[#dedad0] bg-[#faf9f6] p-3 hover:border-[#cfd7f0] hover:bg-[#eceffa]/40">
                                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eceffa] font-bold text-[#2c3275]">{initials}</div>
                                          <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-3">
                                              <div className="min-w-0">
                                                <div className="truncate font-semibold text-[#181d27]">{displayName}</div>
                                                <div className="truncate text-xs text-[#596377]">{jobTitle}</div>
                                              </div>
                                              <div className="text-xs text-[#596377]">{new Date(r.createdAt).toLocaleDateString()}</div>
                                            </div>

                                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                              {(r.resumeData.skills ?? []).length > 0 && (
                                                <span className="rounded-full bg-[#e8f3ee] px-2 py-0.5 text-xs font-medium text-[#1b543f]">{(r.resumeData.skills || []).length} skills</span>
                                              )}
                                              {r.resumeData.template?.id && (
                                                <span className="rounded-full border border-[#dedad0] bg-white px-2 py-0.5 text-xs text-[#414b5c]">{r.resumeData.template?.name ?? r.resumeData.template?.id}</span>
                                              )}
                                            </div>
                                          </div>

                                          <div className="flex flex-col items-end gap-2">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                selectSavedResume(r);
                                              }}
                                              className="crp-btn-primary px-3 py-1 text-xs"
                                            >
                                              Use
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                </div>
                              ) : (
                                <div className="py-4 text-[#596377]">No saved resumes available.</div>
                              )}

                              <div className="mt-3 flex justify-end">
                                <button onClick={() => setShowSavedList(false)} className="rounded-md px-3 py-1 text-sm text-[#414b5c] hover:bg-[#f2f0ea]">Close</button>
                              </div>
                            </div>
                          ) : (
                            <div className="absolute right-0 z-50 mt-2 max-h-[60vh] w-96 overflow-auto rounded-2xl border border-[#dedad0] bg-white p-3 text-sm text-[#181d27] shadow-xl">
                              <div className="mb-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-sm font-bold">Saved resumes</h4>
                                  <span className="text-xs text-[#596377]">{savedResumes?.length ?? 0}</span>
                                </div>
                                <input
                                  aria-label="Filter saved resumes"
                                  placeholder="Filter by name or title"
                                  value={savedFilter}
                                  onChange={(e) => setSavedFilter(e.target.value)}
                                  className="ml-2 w-44 rounded-lg border border-[#cbc7bc] bg-white px-2.5 py-1 text-xs text-[#181d27]"
                                />
                              </div>

                              {loadingSavedResumes ? (
                                <div className="py-4 text-center text-[#596377]">Loading saved resumes...</div>
                              ) : savedResumes && savedResumes.length ? (
                                <div className="space-y-2">
                                  {savedResumes
                                    .filter((r) => {
                                      const q = savedFilter.trim().toLowerCase();
                                      if (!q) return true;
                                      const name = (r.title || r.resumeData.personalInfo?.fullName || "").toLowerCase();
                                      const job = (r.resumeData.personalInfo?.jobTitle || "").toLowerCase();
                                      const skills = (r.resumeData.skills || []).join(" ").toLowerCase();
                                      return name.includes(q) || job.includes(q) || skills.includes(q);
                                    })
                                    .map((r) => {
                                      const displayName = r.title || r.resumeData.personalInfo?.fullName || r.id;
                                      const jobTitle = r.resumeData.personalInfo?.jobTitle || "";
                                      const initials = (displayName || "")
                                        .split(" ")
                                        .filter(Boolean)
                                        .slice(0, 2)
                                        .map((s) => s[0]?.toUpperCase())
                                        .join("") || "—";
                                      return (
                                        <div key={r.id} className="flex items-start gap-3 rounded-xl border border-[#dedad0] bg-[#faf9f6] p-3 hover:border-[#cfd7f0] hover:bg-[#eceffa]/40">
                                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eceffa] font-bold text-[#2c3275]">{initials}</div>
                                          <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-3">
                                              <div className="min-w-0">
                                                <div className="truncate font-semibold text-[#181d27]">{displayName}</div>
                                                <div className="truncate text-xs text-[#596377]">{jobTitle}</div>
                                              </div>
                                              <div className="text-xs text-[#596377]">{new Date(r.createdAt).toLocaleDateString()}</div>
                                            </div>

                                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                              {(r.resumeData.skills ?? []).length > 0 && (
                                                <span className="rounded-full bg-[#e8f3ee] px-2 py-0.5 text-xs font-medium text-[#1b543f]">{(r.resumeData.skills || []).length} skills</span>
                                              )}
                                              {r.resumeData.template?.id && (
                                                <span className="rounded-full border border-[#dedad0] bg-white px-2 py-0.5 text-xs text-[#414b5c]">{r.resumeData.template?.name ?? r.resumeData.template?.id}</span>
                                              )}
                                            </div>
                                          </div>

                                          <div className="flex flex-col items-end gap-2">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                selectSavedResume(r);
                                              }}
                                              className="crp-btn-primary px-3 py-1 text-xs"
                                            >
                                              Use
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                </div>
                              ) : (
                                <div className="py-4 text-[#596377]">No saved resumes available.</div>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    )}
                    {previewOpen && previewResume && (
                      <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#181d27]/40 p-4">
                        <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-3xl border border-[#dedad0] bg-white p-6 text-[#181d27] shadow-2xl">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-editorial text-xl font-bold">{previewResume.title || previewResume.resumeData.personalInfo?.fullName || "Saved resume"}</h3>
                              <div className="text-xs text-[#596377]">{new Date(previewResume.createdAt).toLocaleString()}</div>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => setPreviewOpen(false)} className="rounded-md px-3 py-1 text-sm text-[#414b5c] hover:bg-[#f2f0ea]">Close</button>
                            </div>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="text-xs font-bold uppercase text-[#596377]">Summary</p>
                              <p className="mt-1 text-sm text-[#414b5c]">{previewResume.resumeData.summary || "No summary available."}</p>

                              <p className="mt-3 text-xs font-bold uppercase text-[#596377]">Skills</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {previewResume.resumeData.skills?.length ? (
                                  previewResume.resumeData.skills.slice(0, 18).map((s) => (
                                    <span key={s} className="rounded-full bg-[#eceffa] px-2.5 py-0.5 text-xs font-medium text-[#2c3275]">{s}</span>
                                  ))
                                ) : (
                                  <p className="text-sm text-[#596377]">No skills listed.</p>
                                )}
                              </div>
                            </div>

                            <div>
                              <p className="text-xs font-bold uppercase text-[#596377]">Experience (preview)</p>
                              <div className="mt-2 space-y-3">
                                {previewResume.resumeData.workExperience?.length ? (
                                  previewResume.resumeData.workExperience.slice(0, 3).map((we) => (
                                    <div key={we.id} className="text-sm text-[#414b5c]">
                                      <div className="font-semibold text-[#181d27]">{we.title} {we.company ? `— ${we.company}` : ""}</div>
                                      <div className="text-xs text-[#596377]">{we.startDate} — {we.endDate}</div>
                                      {we.description && <div className="mt-1 line-clamp-3 text-sm text-[#414b5c]">{we.description}</div>}
                                    </div>
                                  ))
                                ) : (
                                  <p className="text-sm text-[#596377]">No experience entries.</p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="mt-6 flex justify-end gap-3">
                            <button
                              onClick={() => {
                                selectSavedResume(previewResume);
                                setPreviewOpen(false);
                                setShowSavedList(false);
                              }}
                              className="crp-btn-primary px-4 py-2 text-sm"
                            >
                              Use in analysis
                            </button>
                            <button onClick={() => setPreviewOpen(false)} className="crp-btn-secondary px-4 py-2 text-sm">Close</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {resumeUploadError && (
                  <p className="rounded-xl border border-[#e5cfc2] bg-[#f8efea] px-3.5 py-2.5 text-sm text-[#733724]" role="alert">
                    {resumeUploadError}
                  </p>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleResumeUpload(file);
                    }
                    e.target.value = "";
                  }}
                />

                <div>
                  <label htmlFor="job-description" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[#414b5c]">
                    Job description
                  </label>
                  <textarea
                    id="job-description"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    rows={10}
                    placeholder="Paste the full job description here. More detail gives the analyzer better context, vocabulary coverage, and stronger recommendations."
                    className="crp-textarea resize-none"
                    disabled={analyzing}
                  />
                </div>
              </div>

              {/* Right Execution Briefing Column */}
              <aside className="bg-[#eceffa]/65 p-5 md:p-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2c3275]">Run analysis</p>
                <h2 className="font-editorial mt-2 text-2xl font-bold tracking-tight text-[#181d27]">Generate the role-fit briefing.</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#414b5c]">
                  This briefing highlights the strongest signals, the biggest gaps, and the clearest path to improve alignment with the target role.
                </p>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-[#cfd7f0] bg-white px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#596377]">Description length</p>
                    <p className="text-sm font-bold tabular-nums text-[#181d27]">{jobDescription.length} characters</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void generateAiSampleJD()}
                    disabled={generatingSampleJD || analyzing}
                    className="crp-btn-secondary min-h-[46px] w-full px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {generatingSampleJD ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating sample job description...
                      </>
                    ) : (
                      <>
                        <BrainCircuit className="h-4 w-4 text-[#3e3bb8]" />
                        Insert sample job description
                      </>
                    )}
                  </button>

                  <button
                    onClick={analyze}
                    disabled={analyzing || resumeUploading || !jobDescription.trim() || !hasActiveResume}
                    className="crp-btn-primary min-h-[48px] w-full px-6 py-3 text-sm disabled:opacity-40"
                  >
                    {analyzing ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Analyzing...
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Start analysis
                      </span>
                    )}
                  </button>
                </div>

                <div className="mt-6 rounded-2xl border border-[#cfd7f0] bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#596377]">Report includes</p>
                  <div className="mt-3 space-y-2.5">
                    {[
                      "A concise role-fit summary",
                      "Prioritized gaps by importance",
                      "Learning resources and an actionable next-step plan",
                    ].map((item, index) => (
                      <div key={item} className="flex items-start gap-3">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eceffa] text-[11px] font-bold text-[#2c3275]">
                          0{index + 1}
                        </div>
                        <p className="text-xs leading-relaxed text-[#414b5c] sm:text-sm">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </section>
        </ScrollReveal>

        {error && (
          <div className="rounded-2xl border border-[#e5cfc2] bg-[#f8efea] px-4 py-3 text-sm text-[#733724]">{error}</div>
        )}

        {/* ── Diagnostic Results Dossier ──────────────────────────────────── */}
        {result && (
          <section id="analysis-results" className="space-y-8" ref={(el) => { resultsRef.current = el; }}>
            <ScrollReveal delayMs={100}>
              <div className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white shadow-xs">
                <div className="grid divide-y divide-[#dedad0] xl:grid-cols-12 xl:divide-x xl:divide-y-0">
                  <div className="bg-[#e8f3ee]/65 p-6 xl:col-span-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1b543f]">Executive summary</p>
                    <div className="mt-4 flex flex-wrap items-end gap-4">
                      <div className="flex items-center gap-4">
                        <ScoreRing
                          value={result.overallScore ?? result.matchScore ?? result.atsScore}
                          caption="Overall signal"
                        />
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#596377]">Overall signal</p>
                      </div>
                      <div className="rounded-full border border-[#c3ddd0] bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1b543f]">
                        Match score {result.matchScore}
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#414b5c]">{result.analysisSummary || result.matchSummary}</p>

                    {result.recommendations?.length > 0 && (
                      <div className="mt-5 rounded-2xl border border-[#c3ddd0] bg-white p-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">Immediate moves</p>
                        <ul className="mt-3 space-y-2">
                          {result.recommendations.slice(0, 5).map((rec) => (
                            <li key={rec} className="flex items-start gap-2 text-xs leading-relaxed text-[#181d27] sm:text-sm">
                              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#1b6349]" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 divide-x divide-y divide-[#dedad0] sm:grid-cols-3 xl:col-span-7">
                    {[
                      { label: "ATS score", value: result.atsScore },
                      { label: "Keyword score", value: result.keywordScore },
                      { label: "Section score", value: result.sectionScore },
                      { label: "Experience score", value: result.experienceScore },
                      { label: "Quality score", value: result.qualityScore },
                      { label: "Job match", value: result.jobMatchScore ?? result.matchScore },
                    ].map((metric) => (
                      <article key={metric.label} className="flex flex-col justify-between bg-white p-5 sm:p-6">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#596377]">{metric.label}</p>
                        <p className="font-editorial mt-4 text-4xl font-bold tracking-tight text-[#181d27]">{metric.value}</p>
                        <ScoreBar label={metric.label} value={metric.value} barOnly className="mt-3" />
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {optimizedHtml && (
              <ScrollReveal delayMs={150}>
                <div ref={optimizedRef} className="rounded-3xl border border-[#cfd7f0] bg-[#eceffa] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#181d27]">Optimized resume preview</p>
                      <p className="mt-0.5 text-xs text-[#414b5c]">AI-suggested improvements based on the analysis.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={applyOptimizedToBuilder} className="crp-btn-primary px-4 py-2 text-sm">
                        Apply optimized changes
                      </button>
                      <button type="button" onClick={() => setOptimizedHtml(null)} className="crp-btn-secondary px-3 py-2 text-sm">
                        Dismiss
                      </button>
                    </div>
                  </div>
                  <div className="prose mt-4 max-w-none rounded-2xl border border-[#cfd7f0] bg-white p-4 text-sm text-[#181d27]" dangerouslySetInnerHTML={{ __html: optimizedHtml }} />
                </div>
              </ScrollReveal>
            )}

            <ScrollReveal delayMs={160}>
              <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
                <div className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white xl:col-span-5">
                  <div className="border-b border-[#dedad0] bg-[#faf9f6] px-6 py-4">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#596377]">Keyword coverage</p>
                  </div>
                  <div className="divide-y divide-[#e2dfd7]">
                    <div className="bg-[#e8f3ee]/45 p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">Matched keywords</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {result.matchedKeywords?.length ? (
                          result.matchedKeywords.slice(0, 12).map((keyword) => (
                            <span key={keyword} className="rounded-full border border-[#c3ddd0] bg-white px-3 py-1 text-xs font-semibold text-[#1b543f]">
                              {keyword}
                            </span>
                          ))
                        ) : (
                          <p className="text-sm text-[#596377]">No matched keywords surfaced.</p>
                        )}
                      </div>
                    </div>

                    <div className="bg-[#f8efea]/55 p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#733724]">Missing keywords</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {result.missingKeywords?.length ? (
                          result.missingKeywords.slice(0, 12).map((keyword) => (
                            <span key={keyword} className="rounded-full border border-[#e5cfc2] bg-white px-3 py-1 text-xs font-semibold text-[#733724]">
                              {keyword}
                            </span>
                          ))
                        ) : (
                          <p className="text-sm text-[#596377]">No missing keywords surfaced.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white p-6 xl:col-span-7">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#596377]">Issues and risk notes</p>
                      <h3 className="font-editorial mt-1.5 text-2xl font-bold tracking-tight text-[#181d27]">What is lowering fit right now</h3>
                    </div>
                    <div className="inline-flex self-start rounded-full border border-[#e5cfc2] bg-[#f8efea] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#733724]">
                      {result.issues?.length ?? 0} issues surfaced
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {result.issues?.length ? (
                      result.issues.map((issue) => (
                        <div key={issue} className="rounded-2xl border border-[#e2dfd7] bg-[#faf9f6] p-4 text-sm leading-relaxed text-[#414b5c]">
                          {issue}
                        </div>
                      ))
                    ) : (
                      <div className="rounded-2xl border border-[#e2dfd7] bg-[#faf9f6] p-4 text-sm text-[#414b5c]">
                        No explicit issues were returned for this resume and job description pair.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <div className="space-y-4">
              <ScrollReveal delayMs={200}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#596377]">Gap breakdown</p>
                    <h3 className="font-editorial mt-1 text-3xl font-bold tracking-tight text-[#181d27]">The capability gaps worth closing next</h3>
                  </div>
                  <div className="inline-flex self-start rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#2c3275]">
                    {result.gaps?.length ?? 0} gaps detected
                  </div>
                </div>
              </ScrollReveal>

              {result.gaps?.length ? (
                result.gaps.map((gap, index) => {
                  const Icon = categoryIcon[gap.category] ?? BadgeCheck;
                  const status = gapStatus[gap.id] ?? "unknown";
                  const resourcesOpen = expandedResources[gap.id] ?? false;
                  return (
                    <ScrollReveal key={`${gap.id}-${index}`} delayMs={220 + index * 40}>
                      <article className="rounded-3xl border border-[#dedad0] bg-white p-5 shadow-xs md:p-6">
                        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#cfd7f0] bg-[#eceffa] text-[#2c3275]">
                                <Icon className="h-4 w-4" />
                              </div>
                              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#596377]">{gap.category}</p>
                            </div>
                            <h4 className="font-editorial mt-3 text-xl font-bold tracking-tight text-[#181d27] sm:text-2xl">{gap.item}</h4>
                            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#414b5c]">{gap.context}</p>
                          </div>
                          <span className={`self-start rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${importanceColor[gap.importance] ?? importanceColor.low}`}>
                            {gap.importance}
                          </span>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2">
                          <button type="button" onClick={() => setStatus(gap.id, "known")} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${status === "known" ? "border-[#c3ddd0] bg-[#e8f3ee] text-[#1b543f]" : "border-[#dedad0] bg-[#faf9f6] text-[#414b5c] hover:bg-[#f2f0ea]"}`}>Known</button>
                          <button type="button" onClick={() => setStatus(gap.id, "learning")} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${status === "learning" ? "border-[#cfd7f0] bg-[#eceffa] text-[#2c3275]" : "border-[#dedad0] bg-[#faf9f6] text-[#414b5c] hover:bg-[#f2f0ea]"}`}>Learning</button>
                          <button type="button" onClick={() => setStatus(gap.id, "unknown")} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${status === "unknown" ? "border-[#e6d7b3] bg-[#faf4e4] text-[#664e14]" : "border-[#dedad0] bg-[#faf9f6] text-[#414b5c] hover:bg-[#f2f0ea]"}`}>Unknown</button>
                        </div>

                        {gap.practicalPlan?.length ? (
                          <div className="mt-5 rounded-2xl border border-[#cfd7f0] bg-[#eceffa]/70 p-4">
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2c3275]">Practical weekly plan</p>
                            <ul className="mt-2.5 space-y-2">
                              {gap.practicalPlan.map((step) => (
                                <li key={`${gap.id}-${step}`} className="flex items-start gap-2.5 text-sm text-[#181d27]">
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3e3bb8]" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {gap.learningResources?.length > 0 && (
                          <div className="mt-5 border-t border-[#e2dfd7] pt-4">
                            <button
                              type="button"
                              onClick={() => toggleResources(gap.id)}
                              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3e3bb8] hover:underline"
                            >
                              Learning resources ({gap.learningResources.length})
                              {resourcesOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </button>

                            {resourcesOpen && (
                              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {gap.learningResources.map((resource) => {
                                  const ResourceIcon = resourceIcon[resource.type] ?? FileText;
                                  return (
                                    <a
                                      key={`${gap.id}-${resource.title}`}
                                      href={platformUrl(resource)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="group rounded-2xl border border-[#dedad0] bg-[#faf9f6] p-4 transition hover:border-[#cfd7f0] hover:bg-[#eceffa]"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ResourceIcon className="h-4 w-4 text-[#3e3bb8]" />
                                        <p className="text-sm font-bold text-[#181d27]">{resource.title}</p>
                                      </div>
                                      <p className="mt-1 text-xs text-[#596377]">{resource.platform}</p>
                                    </a>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    </ScrollReveal>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-[#dedad0] bg-white p-5 text-sm text-[#414b5c]">
                  No explicit gaps were returned for this resume and job description pair.
                </div>
              )}
            </div>

            <ScrollReveal delayMs={260}>
              <div className="rounded-3xl border border-[#cfd7f0] bg-[#eceffa] p-6 md:p-8">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2c3275]">Next move</p>
                    <h3 className="font-editorial mt-2 text-2xl font-bold tracking-tight text-[#181d27] sm:text-3xl">
                      Take the strongest recommendations into the builder.
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#414b5c]">
                      Use Resume Builder to apply the missing keywords, stronger proof points, and tighter positioning that this role needs.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void optimizeResume()}
                      disabled={optimizing || analyzing}
                      className="crp-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 px-5 py-3 text-sm disabled:opacity-50"
                    >
                      {optimizing ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Optimizing...
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2">
                          <BrainCircuit className="h-4 w-4" />
                          Optimize with AI
                        </span>
                      )}
                    </button>

                    <Link href="/create" className="crp-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 px-6 py-3 text-sm">
                      Apply in Resume Builder
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </section>
        )}
      </div>
    </main>
  );
}
