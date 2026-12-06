"use client";

import { useEffect, useState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useResumeStore } from "@/store/resumeStore";
import { useAnalysisStore } from "@/store/analysisStore";
import { useRouter } from "next/navigation";
import { TEMPLATE_CATALOG } from "@/lib/templateCatalog";
import { SiteHeader } from "@/components/SiteHeader";
import ResumeList from "@/components/dashboard/ResumeList";
import ResumePreview from "@/components/dashboard/ResumePreview";
import ActivityTimeline from "@/components/dashboard/ActivityTimeline";
import EmptyState from "@/components/dashboard/EmptyState";
import HeroCard from "@/components/dashboard/HeroCard";
import StatCards from "@/components/dashboard/StatCards";
import ContinueCard from "@/components/dashboard/ContinueCard";
import type { ResumeData } from "@/types/resume";
import CareerStageModal from "@/components/CareerStageModal";
import { getCareerStage } from "@/lib/careerStage";

function SideNav({
  name,
  email,
  tab,
  setTab,
  resumesCount = 0,
  analysisCount = 0,
  priorityActions = [],
  onDismissAction,
}: {
  name?: string | null;
  email?: string | null;
  tab: string;
  setTab: (t: any) => void;
  resumesCount?: number;
  analysisCount?: number;
  priorityActions?: { title: string; detail: string; cta: string; onClick: () => void }[];
  onDismissAction?: (title: string) => void;
}) {
  const initials = (name ?? email ?? "U").split(" ").map((n) => n[0] || "").join("").slice(0, 2).toUpperCase();

  return (
    <aside className="hidden w-72 shrink-0 flex-col gap-5 lg:flex">
      <div className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white shadow-xs">
        <div className="border-b border-[#cfd7f0] bg-[#eceffa] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#cfd7f0] bg-white font-bold text-[#2c3275]">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#181d27]">{name ?? (email ? email.split("@")[0] : "User")}</p>
              <p className="text-xs text-[#596377]">Workspace</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 p-3">
          <button
            onClick={() => setTab("resumes")}
            className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm transition ${
              tab === "resumes"
                ? "border-[#181d27] bg-[#181d27] font-semibold text-white"
                : "border-transparent bg-[#faf9f6] text-[#414b5c] hover:border-[#dedad0] hover:text-[#181d27]"
            }`}
          >
            <span>Resumes</span>
            <span
              className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold ${
                tab === "resumes" ? "bg-white/20 text-white" : "border border-[#dedad0] bg-white text-[#181d27]"
              }`}
            >
              {resumesCount}
            </span>
          </button>
          <button
            onClick={() => setTab("analysis")}
            className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm transition ${
              tab === "analysis"
                ? "border-[#181d27] bg-[#181d27] font-semibold text-white"
                : "border-transparent bg-[#faf9f6] text-[#414b5c] hover:border-[#dedad0] hover:text-[#181d27]"
            }`}
          >
            <span>Analysis</span>
            <span
              className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold ${
                tab === "analysis" ? "bg-white/20 text-white" : "border border-[#dedad0] bg-white text-[#181d27]"
              }`}
            >
              {analysisCount}
            </span>
          </button>
        </div>
      </div>

      {priorityActions.length > 0 && (
        <div className="rounded-3xl border border-[#e5cfc2] bg-[#f8efea] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#733724]">Priority</p>
          <div className="mt-3 flex flex-col gap-2.5">
            {priorityActions.map((a, i) => (
              <div key={`${a.title}-${i}`} className="rounded-2xl border border-[#e5cfc2] bg-white p-3.5">
                <p className="text-sm font-bold text-[#181d27]">{a.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#414b5c]">{a.detail}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={a.onClick} className="crp-btn crp-btn-primary crp-btn-sm">
                    {a.cta}
                  </button>
                  <button onClick={() => onDismissAction?.(a.title)} className="crp-btn crp-btn-ghost crp-btn-sm">
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}

function MobileNav({
  name,
  email,
  tab,
  setTab,
  resumesCount = 0,
  analysisCount = 0,
}: {
  name?: string | null;
  email?: string | null;
  tab: string;
  setTab: (t: any) => void;
  resumesCount?: number;
  analysisCount?: number;
  priorityActions?: { title: string; detail: string; cta: string; onClick: () => void }[];
  onDismissAction?: (title: string) => void;
}) {
  const initials = (name ?? email ?? "U").split(" ").map((n) => n[0] || "").join("").slice(0, 2).toUpperCase();

  return (
    <section className="space-y-3 rounded-3xl border border-[#dedad0] bg-white p-4 shadow-xs lg:hidden">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#cfd7f0] bg-[#eceffa] p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#cfd7f0] bg-white font-bold text-[#2c3275]">
            {initials}
          </div>
          <div>
            <p className="text-sm font-bold text-[#181d27]">{name ?? (email ? email.split("@")[0] : "User")}</p>
            <p className="text-xs text-[#596377]">Workspace</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#dedad0] bg-[#f2f0ea] p-1.5">
        <button
          onClick={() => setTab("resumes")}
          className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
            tab === "resumes"
              ? "bg-white text-[#181d27] shadow-xs"
              : "text-[#414b5c] hover:text-[#181d27]"
          }`}
        >
          <span>Resumes</span>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full border border-[#dedad0] bg-[#faf9f6] px-1.5 py-0.5 text-[10px] font-bold text-[#181d27]">
            {resumesCount}
          </span>
        </button>
        <button
          onClick={() => setTab("analysis")}
          className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
            tab === "analysis"
              ? "bg-white text-[#181d27] shadow-xs"
              : "text-[#414b5c] hover:text-[#181d27]"
          }`}
        >
          <span>Analysis</span>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full border border-[#dedad0] bg-[#faf9f6] px-1.5 py-0.5 text-[10px] font-bold text-[#181d27]">
            {analysisCount}
          </span>
        </button>
      </div>
    </section>
  );
}

// Score helper functions removed — metrics are computed elsewhere when needed

export default function DashboardPage() {
  const { accessToken, userEmail, isLoggedIn, userFullName, supabase, authReady } = useSupabaseAuth();
  const router = useRouter();
  const { setResumeData, setUploadedResume } = useResumeStore();
  const careerStage = useResumeStore((s) => s.careerStage);
  const { setPendingAnalysis } = useAnalysisStore();

  const [showCareerModal, setShowCareerModal] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!isLoggedIn) return;
    if (!supabase) return;

    let cancelled = false;
    (async () => {
      const stage = await getCareerStage(supabase);
      if (cancelled) return;
      if (!stage) {
        setShowCareerModal(true);
      } else {
        useResumeStore.getState().setCareerStage(stage);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, isLoggedIn, supabase]);

  const [tab, setTab] = useState<'resumes' | 'analysis'>('resumes');

  const [query, setQuery] = useState("");
  const [templateFilter, setTemplateFilter] = useState("");
  const [resumes, setResumes] = useState<{
    id: string;
    title: string;
    createdAt: string;
    resumeData: ResumeData;
  }[]>([]);
  const [analysis, setanalysis] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [resumesError, setResumesError] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: "info" | "success" | "error" } | null>(null);
  const [confirm, setConfirm] = useState<null | { id?: string; type: "import-resume" | "delete-resume" | "delete-analysis"; message: string }>(null);
  const [dismissedActions, setDismissedActions] = useState<string[]>([]);
  useEffect(() => {
    if (!isLoggedIn) return;
    // load both lists independently so errors show per-tab
    let cancelled = false;
    setLoading(true);
    setResumesError(null);
    setAuthRequired(false);

    (async () => {
      try {
        const q = templateFilter ? `?templateId=${encodeURIComponent(templateFilter)}` : "";
        const rRes = await fetch(`/api/cloud/resumes${q}`, { headers: { Authorization: `Bearer ${accessToken}` } });
        if (cancelled) return;
        if (!rRes.ok) {
          if (rRes.status === 401) {
            setAuthRequired(true);
            setResumesError("Authentication required — please sign in.");
          } else {
            try {
              const payload = await rRes.json().catch(() => null);
              setResumesError(payload?.error || "Failed to load resumes");
            } catch {
              setResumesError("Failed to load resumes");
            }
          }
        } else {
          const rJson = await rRes.json();
          setResumes(Array.isArray(rJson.resumes) ? rJson.resumes : []);
        }
      } catch (err) {
        if (!cancelled) setResumesError(err instanceof Error ? err.message : "Failed to load resumes");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    (async () => {
      try {
        const aRes = await fetch("/api/cloud/analysis", { headers: { Authorization: `Bearer ${accessToken}` } });
        if (cancelled) return;
        if (!aRes.ok) {
          if (aRes.status === 401) {
            setAuthRequired(true);
            setToast({ message: "Authentication required — please sign in.", type: "error" });
            setTimeout(() => setToast(null), 5000);
          } else {
            try {
              const payload = await aRes.json().catch(() => null);
              setToast({ message: payload?.error || "Failed to load analysis", type: "error" });
              setTimeout(() => setToast(null), 5000);
            } catch {
              setToast({ message: "Failed to load analysis", type: "error" });
              setTimeout(() => setToast(null), 5000);
            }
          }
        } else {
          const aJson = await aRes.json();
          setanalysis(Array.isArray(aJson.analysis) ? aJson.analysis : []);
        }
      } catch (err) {
        if (!cancelled) {
          setToast({ message: err instanceof Error ? err.message : "Failed to load analysis", type: "error" });
          setTimeout(() => setToast(null), 5000);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, accessToken, templateFilter]);

  

  // overallScore removed (readiness panel hidden)

  const latestAnalysis = [...analysis]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  const latestMissingSkills: string[] = Array.isArray(latestAnalysis?.result?.missingSkills)
    ? latestAnalysis.result.missingSkills.slice(0, 3)
    : [];
  const latestRecommendations: string[] = Array.isArray(latestAnalysis?.result?.recommendations)
    ? latestAnalysis.result.recommendations.slice(0, 2)
    : [];

  const actionQueue = [
    !resumes.length
      ? {
          title: "Create your first tailored resume",
          detail: "Start a resume draft so your score and action plan can update from live data.",
          cta: "Create resume",
          onClick: () => router.push("/create"),
        }
      : null,
    {
      title: careerStage === "FRESHER" ? "Browse internship openings" : "Browse matching jobs",
      detail: careerStage === "FRESHER"
        ? "See internship and entry-level roles ranked for your resume."
        : "See full-time roles ranked by your current resume and seniority fit.",
      cta: "Open jobs",
      onClick: () => router.push("/jobs"),
    },
    latestMissingSkills[0]
      ? {
          title: `Add missing skill: ${latestMissingSkills[0]}`,
          detail: "Your latest analysis found a role-relevant gap that should be reflected in experience or skills.",
          cta: "Open analysis",
          onClick: () => router.push("/gap-analysis/analysis"),
        }
      : null,
    latestRecommendations[0]
      ? {
          title: "Apply your latest recommendation",
          detail: latestRecommendations[0],
          cta: "Review",
          onClick: () => router.push("/gap-analysis/analysis"),
        }
      : null,
    {
      title: "Keep your workspace current",
      detail: "Run a new analysis after each major edit so your ATS and readiness scores stay aligned.",
      cta: "New analysis",
      onClick: () => router.push("/gap-analysis/analysis"),
    },
  ].filter((item): item is NonNullable<typeof item> => item != null).slice(0, 4);

  const visibleActions = actionQueue.filter((a) => !dismissedActions.includes(a.title));
  const dashboardStats = [
    { label: "Total Resumes", value: resumes.length, hint: resumes.length === 1 ? "one saved draft" : "saved drafts" },
    { label: "Analysis Done", value: analysis.length, hint: analysis.length === 1 ? "recent scan" : "scans" },
    { label: "Priority Actions", value: visibleActions.length, hint: visibleActions[0]?.title ?? "next move" },
    {
      label: "Current Stage",
      value: careerStage ? careerStage.toLowerCase().split("_").join(" ") : "unassigned",
      hint: "career profile",
    },
  ];

  // (stageStats removed — KPI cards were taken out per design)


  useEffect(() => {
    if (!isLoggedIn) return;
  }, [isLoggedIn]);

  useEffect(() => {
    // When the active tab changes or the lists load, auto-select the newest item
    if (tab === 'resumes') {
      if (resumes.length > 0) {
        const latest = [...resumes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
        setSelectedId(latest.id);
      } else {
        setSelectedId(null);
      }
    } else {
      if (analysis.length > 0) {
        const latest = [...analysis].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
        setSelectedId(latest.id);
      } else {
        setSelectedId(null);
      }
    }
  }, [tab, resumes, analysis]);

  function openResumeInBuilder(id: string) {
    const r = resumes.find((x) => x.id === id);
    if (!r) return;
    // Populate the main resume data immediately so the builder always has
    // the snapshot available, and also set the uploadedResume slot so the
    // create page can show the prefill banner and run any prefill logic.
    setResumeData(r.resumeData);
    setUploadedResume({ label: `Saved resume - ${new Date(r.createdAt).toLocaleDateString()}`, resumeData: r.resumeData });
    router.push("/create?step=preview");
  }

  return (
    <div className="home-shell crp-shell relative isolate min-h-screen text-[#181d27]">
      <SiteHeader />
      {showCareerModal && (
        <CareerStageModal
          onComplete={(stage) => {
            useResumeStore.getState().setCareerStage(stage);
            setShowCareerModal(false);
          }}
        />
      )}
      {/* Toast — always-present region so screen readers announce changes */}
      <div
        aria-live={toast?.type === "error" ? "assertive" : "polite"}
        aria-atomic="true"
        role={toast?.type === "error" ? "alert" : "status"}
        className={`fixed right-4 top-24 z-50 max-w-[calc(100vw-2rem)] rounded-2xl px-4 py-3 text-sm font-semibold shadow-[0_18px_40px_-18px_rgba(18,22,46,0.45)] transition-all duration-300 sm:right-6 ${
          toast
            ? `translate-y-0 opacity-100 ${
                toast.type === "error"
                  ? "border border-[#e5cfc2] bg-[#f8efea] text-[#733724]"
                  : toast.type === "success"
                  ? "border border-[#c3ddd0] bg-[#e8f3ee] text-[#1b543f]"
                  : "border border-[#2b3262] bg-[#1a2048] text-white"
              }`
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        {toast?.message ?? ""}
      </div>

      {/* Top Executive KPI & Cockpit Band */}
      <section className="border-b border-[#dedad0] bg-[#f2f0ea]/75">
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6">
          <HeroCard userName={userFullName ?? undefined} />
          <ContinueCard
            latestScore={
              typeof latestAnalysis?.result?.score === "number"
                ? Math.max(0, Math.min(100, Math.round(latestAnalysis.result.score * 100)))
                : null
            }
            latestScanDate={
              latestAnalysis?.createdAt ? new Date(latestAnalysis.createdAt).toLocaleDateString() : null
            }
            latestResumeTitle={
              [...resumes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]?.title ?? null
            }
          />
          <StatCards stats={dashboardStats} />
        </div>
      </section>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="space-y-4 lg:hidden">
          <MobileNav
            name={userFullName ?? null}
            email={userEmail ?? null}
            tab={tab}
            setTab={setTab}
            resumesCount={resumes.length}
            analysisCount={analysis.length}
            priorityActions={visibleActions}
            onDismissAction={(title) => setDismissedActions((s) => [...s, title])}
          />
        </div>

        <div className="mt-5 flex flex-col gap-6 lg:mt-0 lg:flex-row lg:items-start">
          <SideNav
            name={userFullName ?? null}
            email={userEmail ?? null}
            tab={tab}
            setTab={setTab}
            resumesCount={resumes.length}
            analysisCount={analysis.length}
            priorityActions={visibleActions}
            onDismissAction={(title) => setDismissedActions((s) => [...s, title])}
          />

          <div className="min-w-0 flex-1 space-y-6">
            {confirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181d27]/40 p-4">
                <div className="w-full max-w-sm rounded-3xl border border-[#dedad0] bg-white p-6 shadow-2xl">
                  <p className="mb-5 text-sm leading-relaxed text-[#414b5c]">{confirm.message}</p>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirm(null)}
                      className="crp-btn crp-btn-secondary px-4 py-2 text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const id = confirm.id;
                        const type = confirm.type;
                        setConfirm(null);
                        if (!id) return;

                        if (type === "import-resume") {
                          openResumeInBuilder(id);
                          setToast({ message: "Resume imported into builder.", type: "success" });
                          setTimeout(() => setToast(null), 3000);
                          return;
                        }

                        try {
                          if (type === "delete-resume") {
                            const res = await fetch(`/api/cloud/resumes/${encodeURIComponent(id)}`, {
                              method: "DELETE",
                              headers: { Authorization: `Bearer ${accessToken}` },
                            });
                            if (res.ok) {
                              setResumes((s) => s.filter((x) => x.id !== id));
                              setToast({ message: "Saved resume deleted.", type: "success" });
                            } else {
                              const payload = await res.json().catch(() => null);
                              setToast({ message: payload?.error || "Failed to delete resume.", type: "error" });
                            }
                          } else if (type === "delete-analysis") {
                            const res = await fetch(`/api/cloud/analysis/${encodeURIComponent(id)}`, {
                              method: "DELETE",
                              headers: { Authorization: `Bearer ${accessToken}` },
                            });
                            if (res.ok) {
                              setanalysis((s) => s.filter((x) => x.id !== id));
                              setToast({ message: "Analysis deleted.", type: "success" });
                              if (selectedId === id) setSelectedId(null);
                            } else {
                              const payload = await res.json().catch(() => null);
                              setToast({ message: payload?.error || "Failed to delete analysis.", type: "error" });
                            }
                          }
                        } catch {
                          setToast({ message: "Failed to perform action.", type: "error" });
                        }
                        setTimeout(() => setToast(null), 3000);
                      }}
                      className="crp-btn crp-btn-primary px-4 py-2 text-sm font-semibold"
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              </div>
            )}

            <ScrollReveal delayMs={100}>
              {tab === "resumes" ? (
                <section className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e2dfd7] pb-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#596377]">Saved Resumes</p>
                      <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[#181d27] sm:text-3xl">Saved resumes</h2>
                      <p className="mt-1 text-sm text-[#414b5c]">Manage saved resumes and open them in the builder.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#2c3275]">
                        <BriefcaseBusiness className="h-3.5 w-3.5" />
                        {resumes.length} resumes
                      </div>
                      <select
                        value={templateFilter}
                        onChange={(e) => setTemplateFilter(e.target.value)}
                        className="rounded-xl border border-[#cbc7bc] bg-white px-3 py-2 text-xs font-semibold text-[#181d27]"
                        aria-label="Filter by template"
                      >
                        <option value="">All templates</option>
                        {TEMPLATE_CATALOG.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
                    <div className="xl:col-span-2">
                      <ResumeList
                        resumes={resumes}
                        analyses={analysis}
                        mode={"resumes"}
                        query={query}
                        setQuery={setQuery}
                        selectedId={selectedId}
                        onSelect={(id) => setSelectedId(id)}
                        onDelete={(id) => setConfirm({ id, type: "delete-resume", message: "Delete this resume? This cannot be undone." })}
                        loading={loading}
                      />

                      {resumesError && (
                        <div className="mt-3 rounded-xl border border-[#e5cfc2] bg-[#f8efea] px-4 py-3 text-sm text-[#733724]">
                          {resumesError}
                          {authRequired && (
                            <button type="button" onClick={() => router.push("/login")} className="ml-3 font-semibold underline">
                              Sign in
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-6 xl:col-span-3">
                      {resumes.length === 0 && !loading ? (
                        <EmptyState onCreate={() => router.push("/create")} />
                      ) : (
                        <ResumePreview
                          item={selectedId ? resumes.find((r) => r.id === selectedId) : undefined}
                          analyses={analysis}
                          onOpen={() => {
                            const id = selectedId;
                            if (!id) return;
                            openResumeInBuilder(id);
                          }}
                        />
                      )}

                      <ActivityTimeline items={resumes.slice(0, 8)} />
                    </div>
                  </div>
                </section>
              ) : (
                <section className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e2dfd7] pb-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#596377]">Saved analysis</p>
                      <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[#181d27] sm:text-3xl">Saved analysis</h2>
                      <p className="mt-1 text-sm text-[#414b5c]">Open previous analysis, re-run, or export them.</p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#2c3275]">
                      <BriefcaseBusiness className="h-3.5 w-3.5" />
                      {analysis.length} analysis
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
                    <div className="xl:col-span-2">
                      <ResumeList
                        resumes={resumes}
                        analyses={analysis}
                        mode={"analysis"}
                        query={query}
                        setQuery={setQuery}
                        selectedId={selectedId}
                        onSelect={(id) => setSelectedId(id)}
                        loading={loading}
                      />
                    </div>

                    <div className="flex flex-col gap-6 xl:col-span-3">
                      {analysis.length === 0 && !loading ? (
                        <div className="rounded-3xl border border-[#dedad0] bg-white p-8 text-center">
                          <h3 className="font-editorial mb-2 text-xl font-bold text-[#181d27]">No saved analysis yet</h3>
                          <p className="mb-4 text-sm text-[#414b5c]">Analyze a job description to get AI-driven recommendations and ATS scores.</p>
                          <div className="flex justify-center">
                            <button type="button" onClick={() => router.push("/gap-analysis/analysis")} className="crp-btn-primary px-5 py-2.5 text-sm">
                              Create Analysis
                            </button>
                          </div>
                        </div>
                      ) : selectedId == null ? (
                        <div className="rounded-3xl border border-[#dedad0] bg-white p-6 text-center text-sm text-[#414b5c]">
                          Select an analysis to view details.
                        </div>
                      ) : (
                        (() => {
                          const item = analysis.find((a) => a.id === selectedId);
                          if (!item) return <div className="rounded-3xl border border-[#dedad0] bg-white p-6 text-sm text-[#596377]">Analysis not found.</div>;

                          const score = item.result?.score != null ? Math.round(item.result.score * 100) : null;
                          const missing: string[] = item.result?.missingSkills ?? [];
                          const recommendations: string[] = item.result?.recommendations ?? [];

                          return (
                            <div className="rounded-3xl border border-[#dedad0] bg-white p-6 shadow-xs">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <h3 className="font-editorial text-xl font-bold text-[#181d27]">{item.targetRole || "Analysis"}</h3>
                                  <p className="text-xs text-[#596377]">{new Date(item.createdAt).toLocaleString()}</p>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      try {
                                        setUploadedResume({
                                          label: `Cloud snapshot - ${new Date(item.createdAt).toLocaleDateString()}`,
                                          resumeData: item.resumeSnapshot,
                                        });
                                        setPendingAnalysis({ jobDescription: item.jobDescription, result: item.result });
                                        router.push("/gap-analysis/analysis#analysis-results");
                                      } catch {
                                        setToast({ message: "Failed to open analysis.", type: "error" });
                                        setTimeout(() => setToast(null), 3000);
                                      }
                                    }}
                                    className="crp-btn-primary px-4 py-1.5 text-sm"
                                  >
                                    Open
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirm({ id: item.id, type: "delete-analysis", message: "Delete this analysis? This cannot be undone." })}
                                    className="crp-btn-ghost px-3 py-1.5 text-sm"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>

                              <div className="mt-4">
                                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#596377]">Job description</p>
                                <div className="max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl border border-[#dedad0] bg-[#faf9f6] p-3.5 text-sm text-[#414b5c]">
                                  {item.jobDescription || "(none)"}
                                </div>
                              </div>

                              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {score != null && (
                                  <div className="rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] p-4">
                                    <p className="text-xs font-bold uppercase tracking-wide text-[#1b543f]">Match score</p>
                                    <p className="font-editorial mt-1 text-3xl font-bold text-[#181d27]">{score}%</p>
                                  </div>
                                )}

                                {missing.length > 0 && (
                                  <div className="rounded-2xl border border-[#e5cfc2] bg-[#f8efea] p-4">
                                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#733724]">Missing skills</p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {missing.map((sk, i) => (
                                        <span key={i} className="rounded-full border border-[#e5cfc2] bg-white px-2.5 py-0.5 text-xs font-medium text-[#733724]">
                                          {sk}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {recommendations.length > 0 && (
                                  <div className="rounded-2xl border border-[#cfd7f0] bg-[#eceffa] p-4 sm:col-span-2">
                                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#2c3275]">Recommendations</p>
                                    <ul className="space-y-1 text-sm text-[#181d27]">
                                      {recommendations.map((r: any, i: number) => (
                                        <li key={i}>→ {r}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })()
                      )}

                      <ActivityTimeline items={analysis.slice(0, 8)} />
                    </div>
                  </div>
                </section>
              )}
            </ScrollReveal>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
