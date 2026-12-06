"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { LayoutTemplate, Wand2 } from "lucide-react";
import { draftHasContent, useResumeStore } from "@/store/resumeStore";
import { useSearchParams } from "next/navigation";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import StepIndicator from "@/components/StepIndicator";
import AccentColorPicker from "@/components/AccentColorPicker";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AuthGateCard } from "@/components/AuthGateCard";
import { DraftStatus, LivePreviewSheet } from "@/components/LivePreviewSheet";
import { CompletenessMeter } from "@/components/CompletenessMeter";
import { TemplateMatchmaker } from "@/components/TemplateMatchmaker";
import { TemplateCompare } from "@/components/TemplateCompare";
import { TiltStage } from "@/components/TiltStage";
import { FitResumePage } from "@/components/FitResumePage";
import { RecentTemplatesStrip } from "@/components/RecentTemplatesStrip";
import { useRecentTemplates } from "@/hooks/useRecentTemplates";
import { getDefaultTemplateAccent } from "@/lib/templateTheme";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import {
  TEMPLATE_CATALOG as TEMPLATE_OPTIONS,
  TemplatePreviewCard,
} from "@/components/templates/templateGallery";
import type { TemplateCatalogItem } from "@/components/templates/templateGallery";
import type { TemplateId } from "@/types/resume";
import { trackEvent } from "@/lib/analytics";
import { isPremiumTemplatesEnabledClient } from "@/lib/featureFlags";
import type { CareerLevel, RoleCategory, TemplateTierFilter } from "@/lib/templateCatalog";

const StepShell = ({ title }: { title: string }) => (
  <div className="max-w-full rounded-2xl border border-[#dedad0] bg-white p-4 shadow-xs md:p-6">
    <div className="animate-pulse space-y-4">
      <div>
        <div className="h-3 w-28 rounded-full bg-[#eae7df]" />
        <div className="mt-3 h-8 w-72 max-w-full rounded-xl bg-[#eae7df]" />
        <div className="mt-2 h-4 w-52 max-w-full rounded-full bg-[#f2f0ea]" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[#e2dfd7] bg-[#faf9f6] p-4">
          <div className="h-4 w-24 rounded-full bg-[#eae7df]" />
          <div className="space-y-2">
            <div className="h-3 w-full rounded-full bg-[#eae7df]" />
            <div className="h-3 w-5/6 rounded-full bg-[#eae7df]" />
            <div className="h-3 w-2/3 rounded-full bg-[#eae7df]" />
          </div>
        </div>
        <div className="space-y-3 rounded-2xl border border-[#e2dfd7] bg-[#faf9f6] p-4">
          <div className="h-4 w-24 rounded-full bg-[#eae7df]" />
          <div className="space-y-2">
            <div className="h-3 w-full rounded-full bg-[#eae7df]" />
            <div className="h-3 w-5/6 rounded-full bg-[#eae7df]" />
            <div className="h-3 w-2/3 rounded-full bg-[#eae7df]" />
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-dashed border-[#dedad0] bg-[#faf9f6] px-4 py-3 text-sm text-[#596377]">
        Loading {title}...
      </div>
    </div>
  </div>
);

const PersonalInfoStep = dynamic(() => import("@/components/steps/PersonalInfoStep"), {
  ssr: false,
  loading: () => <StepShell title="Personal information" />,
});

const ExperienceStep = dynamic(() => import("@/components/steps/ExperienceStep"), {
  ssr: false,
  loading: () => <StepShell title="Experience" />,
});

const EducationStep = dynamic(() => import("@/components/steps/EducationStep"), {
  ssr: false,
  loading: () => <StepShell title="Education" />,
});

const SkillsStep = dynamic(() => import("@/components/steps/SkillsStep"), {
  ssr: false,
  loading: () => <StepShell title="Skills" />,
});

const PreviewStep = dynamic(() => import("@/components/steps/PreviewStep"), {
  ssr: false,
  loading: () => <StepShell title="Preview" />,
});

const flowStages = [
  { number: "01", title: "Template" },
  { number: "02", title: "Fill Details" },
  { number: "03", title: "Final Preview" }
];

const stepDetails = {
  personal: {
    title: "Personal foundations",
    helper: "Set your contact details and resume basics before expanding the rest of the document.",
  },
  experience: {
    title: "Experience editor",
    helper: "Strengthen impact statements so your strongest work reads clearly and credibly.",
  },
  education: {
    title: "Education and credentials",
    helper: "Add academic and credential details that support your professional story.",
  },
  skills: {
    title: "Skill alignment",
    helper: "Surface the right keywords, tools, and capabilities for ATS and recruiters.",
  },
  preview: {
    title: "Review and export",
    helper: "Check readiness, polish weak areas, and export with confidence.",
  },
} as const;

function FlowStrip({ activeStep }: { activeStep: number }) {
  return (
    <nav aria-label="Resume builder progress" className="border-b border-[#dedad0] bg-[#f2f0ea]">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.22em] text-[#2c3275]">Template flow</span>
        <div role="list" aria-label="Template flow steps" className="flex flex-wrap items-center gap-2">
          {flowStages.map((step, index) => {
            const isActive = index === activeStep;
            return (
              <div
                key={step.number}
                role="listitem"
                aria-current={isActive ? "step" : undefined}
                aria-label={`Go to step ${index + 1}: ${step.title}`}
                className={
                  isActive
                    ? "inline-flex items-center gap-2 rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3 py-1 text-xs font-semibold text-[#181d27]"
                    : "inline-flex items-center gap-2 rounded-full border border-transparent px-3 py-1 text-xs font-medium text-[#596377]"
                }
              >
                <span
                  className={
                    isActive
                      ? "flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#181d27] text-[10px] font-bold text-white"
                      : "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#cbc7bc] bg-white text-[10px] font-bold text-[#596377]"
                  }
                >
                  {step.number}
                </span>
                <span>{step.title}</span>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}


function CreatePageContent() {
  const {
    currentStep,
    selectedTemplate,
    templateAccentColor,
    resumeData,
    setSelectedTemplate,
    setResumeData,
    goToStep,
    reset,
    careerStage,
  } = useResumeStore();
  const { resumeHistory } = useResumeStore();
  const { uploadedResume, setUploadedResume } = useResumeStore();
  const { isLoggedIn, authReady } = useSupabaseAuth();

  // "gate" = upload/scratch choice screen, "form" = step form
  const [mode, setMode] = useState<"gate" | "form">("gate");

  const searchParams = useSearchParams();
  // Derive the step query string so the effect depends on a primitive value
  const stepQuery = searchParams?.get("step") ?? null;
  // Use a ref for prefilled so the effect can read it without being a dep
  const prefilledRef = useRef(false);
  const [prefilled, setPrefilled] = useState(false);
  // Separate banner visibility from the `prefilled` flag so we can hide the
  // banner after a short timeout while keeping the form in a prefilled state
  const [showPrefillBanner, setShowPrefillBanner] = useState(false);
  useEffect(() => {
    if (!showPrefillBanner) return;
    const t = setTimeout(() => setShowPrefillBanner(false), 3000);
    return () => clearTimeout(t);
  }, [showPrefillBanner]);

  useEffect(() => {
    if (stepQuery && ["personal", "experience", "education", "skills", "preview"].includes(stepQuery)) {
      // If the user brought an uploaded resume from the gap-analysis flow, apply it into the main resume data so the form pre-fills.
      if (uploadedResume && !prefilledRef.current) {
        setResumeData(uploadedResume.resumeData);
        setUploadedResume(null);
        prefilledRef.current = true;
        setPrefilled(true);
        setShowPrefillBanner(true);
      }
      goToStep(stepQuery as Parameters<typeof goToStep>[0]);
      setMode("form");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepQuery]);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadMsgIdx, setUploadMsgIdx] = useState(0);

  const UPLOAD_MESSAGES = [
    "Reading your resume...",
    "Identifying your experience...",
    "Extracting skills & achievements...",
    "Recognising education & certifications...",
    "Organising your work history...",
    "Almost there — putting it all together...",
  ];
  const [showStartChoice, setShowStartChoice] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<TemplateId | null>(null);
  const [activeTierFilter, setActiveTierFilter] = useState<TemplateTierFilter>("all");
  const [activeRoleCategory, setActiveRoleCategory] = useState<RoleCategory>("all");
  const [activeLevelCategory, setActiveLevelCategory] = useState<CareerLevel>("all");
  const [activeFilter, setActiveFilter] = useState<
    "all" | "simple" | "modern" | "one-column" | "with-photo" | "professional" | "ats"
  >("all");
  const [templates, setTemplates] = useState<TemplateCatalogItem[]>(TEMPLATE_OPTIONS);
  const [recommendedTemplateIds, setRecommendedTemplateIds] = useState<TemplateId[]>([]);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateCatalogItem | null>(null);
  const [focusedTemplateId, setFocusedTemplateId] = useState<TemplateId | null>(null);
  const premiumEnabled = isPremiumTemplatesEnabledClient();
  const trackedViews = useRef<Set<string>>(new Set());
  const previewPanelRef = useRef<HTMLDivElement>(null);
  const shouldScrollToPreviewRef = useRef(false);
  const [previewPulse, setPreviewPulse] = useState(false);
  const [compareIds, setCompareIds] = useState<TemplateId[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  // null = follow the default (show the draft whenever one exists); true/false = user choice.
  const [useMyDetails, setUseMyDetails] = useState<boolean | null>(null);
  const { recent: recentTemplateIds, record: recordRecentTemplate, clear: clearRecentTemplates } = useRecentTemplates();
  // Only count a template as "viewed" once the user has actually interacted with the gallery,
  // not for the default template the page focuses on load.
  const galleryTouchedRef = useRef(false);
  // Incrementing this forces step components to remount so their useState
  // initializers re-run against the freshly-populated store.
  const [uploadKey, setUploadKey] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTemplates() {
      try {
        const res = await fetch("/api/templates", { cache: "no-store" });
        if (!res.ok) return;
        const payload = await res.json();
        if (!cancelled && Array.isArray(payload.templates)) {
          setTemplates(payload.templates as TemplateCatalogItem[]);
        }
      } catch {
        // Fail open with local fallback catalog.
      }
    }

    async function loadRecommendations() {
      try {
        const jdId = searchParams?.get("jdId") || "default";
        const res = await fetch(`/api/templates/recommend?jdId=${encodeURIComponent(jdId)}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const payload = await res.json();
        if (!cancelled && Array.isArray(payload.templateIds)) {
          setRecommendedTemplateIds(payload.templateIds as TemplateId[]);
        }
      } catch {
        // Keep recommendations optional.
      }
    }

    void loadTemplates();
    void loadRecommendations();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const visibleTemplates = useMemo(() => {
    return templates.filter((t) => {
      if (activeFilter !== "all") {
        if (activeFilter === "ats" && !(t.tags.some((tag: string) => tag.includes("ATS")) || t.category === "ats")) {
          return false;
        }
        if (activeFilter === "one-column" && !["classic", "minimal", "executive", "terra"].includes(t.id)) {
          return false;
        }
        if (activeFilter === "with-photo" && !["creative", "chronos", "slate", "nova", "prism"].includes(t.id)) {
          return false;
        }
        if (!["ats", "one-column", "with-photo"].includes(activeFilter) && t.category !== activeFilter) {
          return false;
        }
      }

      if (activeTierFilter === "free" && t.isPremium) return false;
      if (activeTierFilter === "premium" && !t.isPremium) return false;
      if (activeTierFilter === "recommended" && !recommendedTemplateIds.includes(t.id)) return false;
      if (activeRoleCategory !== "all" && t.roleCategory !== activeRoleCategory) return false;
      if (activeLevelCategory !== "all" && t.levelCategory !== activeLevelCategory) return false;
      if (!premiumEnabled && t.isPremium) return false;

      return true;
    });
  }, [
    activeFilter,
    activeTierFilter,
    activeRoleCategory,
    activeLevelCategory,
    premiumEnabled,
    recommendedTemplateIds,
    templates,
  ]);

  const freeTemplates = visibleTemplates.filter((template) => !template.isPremium);
  const premiumTemplates = visibleTemplates.filter((template) => template.isPremium);
  const orderedTemplates = useMemo(() => [...freeTemplates, ...premiumTemplates], [freeTemplates, premiumTemplates]);
  const currentStepMeta = stepDetails[currentStep];
  const qualityChecks = [
    {
      label: "Personal details",
      done: Boolean(
        resumeData.personalInfo.fullName?.trim() &&
          resumeData.personalInfo.email?.trim() &&
          resumeData.personalInfo.phone?.trim() &&
          resumeData.personalInfo.location?.trim()
      ),
    },
    { label: "Summary written", done: Boolean(resumeData.summary?.trim()) },
    { label: "Experience added", done: resumeData.workExperience.length > 0 },
    { label: "Education added", done: resumeData.education.length > 0 },
    { label: "Skills added", done: resumeData.skills.length > 0 },
  ];
  const completedChecks = qualityChecks.filter((item) => item.done).length;
  const hasDraft = draftHasContent(resumeData);
  const showMyDetails = hasDraft && (useMyDetails ?? true);
  const builderSuggestions = [
    resumeData.summary?.trim()
      ? "Keep your summary concise and aligned with the strongest proof points in your experience."
      : careerStage === "FRESHER"
      ? "Write a short summary that highlights your projects, strengths, and the role type you want next."
      : "Write a short summary that highlights scope, impact, and the level of role you are targeting.",
    resumeData.workExperience.length > 0
      ? careerStage === "FRESHER"
        ? "Turn internship or project bullets into outcome-driven lines that show readiness."
        : "Add outcome-driven metrics to your strongest role for more recruiter signal."
      : careerStage === "FRESHER"
      ? "Add project, internship, or campus experience entries to create a stronger first-job story."
      : "Add at least one experience entry to unlock stronger preview quality and export confidence.",
    resumeData.skills.length > 0
      ? careerStage === "FRESHER"
        ? "Keep your skills section focused on the tools you can demonstrate through projects or internships."
        : "Keep your skills section focused on the tools and capabilities you can defend in interviews."
      : careerStage === "FRESHER"
      ? "Add core tools, coursework skills, and portfolio technologies so the resume reads as complete."
      : "Add your strongest tools, platforms, and domain skills so the resume reads as complete.",
  ];
  useEffect(() => {
    visibleTemplates.forEach((template) => {
      if (trackedViews.current.has(template.id)) return;
      trackedViews.current.add(template.id);
      trackEvent("template_view", {
        templateId: template.id,
        isPremium: template.isPremium,
        priceModel: template.priceModel,
      });
    });
  }, [visibleTemplates]);

  useEffect(() => {
    if (!visibleTemplates.length) {
      setFocusedTemplateId(null);
      return;
    }

    const currentFocusedVisible = visibleTemplates.some((template) => template.id === focusedTemplateId);
    if (currentFocusedVisible) return;

    const selectedVisible = visibleTemplates.find((template) => template.id === selectedTemplate);
    setFocusedTemplateId((selectedVisible ?? visibleTemplates[0]).id);
  }, [focusedTemplateId, selectedTemplate, visibleTemplates]);

  const focusedTemplate = orderedTemplates.find((template) => template.id === focusedTemplateId) ?? orderedTemplates[0] ?? null;

  function focusTemplate(templateId: TemplateId, scrollToPreview = false) {
    setFocusedTemplateId(templateId);
    shouldScrollToPreviewRef.current =
      scrollToPreview && typeof window !== "undefined" && window.matchMedia("(max-width: 1279px)").matches;
  }

  /** Clear every gallery filter so a template chosen elsewhere is always visible in the stage. */
  function showTemplateInGallery(templateId: TemplateId) {
    setActiveTierFilter("all");
    setActiveFilter("all");
    setActiveRoleCategory("all");
    setActiveLevelCategory("all");
    focusTemplate(templateId, true);
  }

  function surpriseMe() {
    const pool = orderedTemplates.filter((t) => t.id !== focusedTemplateId);
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setPreviewPulse(true);
    focusTemplate(pick.id);
  }

  function toggleCompare(templateId: TemplateId) {
    setCompareIds((current) => {
      if (current.includes(templateId)) return current.filter((id) => id !== templateId);
      // Keep the two most recent picks so a third click swaps the oldest out.
      return [...current, templateId].slice(-2);
    });
  }

  useEffect(() => {
    if (focusedTemplateId && galleryTouchedRef.current) recordRecentTemplate(focusedTemplateId);
  }, [focusedTemplateId, recordRecentTemplate]);

  /** Arrow keys (plus Home/End) walk the template list and preview each one as focus lands. */
  function onRailKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-template-id]"));
    if (items.length === 0) return;
    const current = items.findIndex((el) => el === document.activeElement || el.contains(document.activeElement));
    if (current === -1) return;
    event.preventDefault();
    galleryTouchedRef.current = true;
    cancelHoverFocus();
    let next = current;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = Math.min(items.length - 1, current + 1);
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = Math.max(0, current - 1);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = items.length - 1;
    const target = items[next];
    target.focus();
    const id = target.dataset.templateId as TemplateId | undefined;
    if (id) setFocusedTemplateId(id);
  }

  // Desktop only: resting the pointer (or keyboard focus) on a rail item previews it in the
  // large stage after a short intent delay. Touch and narrow layouts still use tap to focus.
  const hoverTimerRef = useRef<number | null>(null);
  function cancelHoverFocus() {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }
  function hoverFocusTemplate(templateId: TemplateId, pointerType: string) {
    if (pointerType !== "mouse" && pointerType !== "pen") return;
    if (typeof window === "undefined" || !window.matchMedia("(min-width: 1280px)").matches) return;
    cancelHoverFocus();
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      setFocusedTemplateId(templateId);
    }, 140);
  }
  useEffect(() => cancelHoverFocus, []);

  useEffect(() => {
    if (!focusedTemplateId || !shouldScrollToPreviewRef.current) return;

    shouldScrollToPreviewRef.current = false;
    requestAnimationFrame(() => {
      setPreviewPulse(true);
      previewPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [focusedTemplateId]);

  useEffect(() => {
    if (!previewPulse) return;

    const timeoutId = window.setTimeout(() => setPreviewPulse(false), 900);
    return () => window.clearTimeout(timeoutId);
  }, [previewPulse]);

  function startFreshFlow(templateToKeep?: TemplateId) {
    reset();
    if (templateToKeep) setSelectedTemplate(templateToKeep);
    goToStep("personal");
    setPrefilled(false);
    setUploadError("");
    setUploadKey((k) => k + 1);
  }

  async function persistTemplateSelection(templateId: TemplateId) {
    try {
      await fetch("/api/user/templates/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId }),
      });
    } catch {
      // Selection already persists in local state; API persistence is best-effort.
    }
  }

  function askStartPath(templateId: TemplateId) {
    setSelectedTemplate(templateId);
    setPendingTemplate(templateId);
    setShowStartChoice(true);
    void persistTemplateSelection(templateId);
    const template = templates.find((item) => item.id === templateId);
    trackEvent("template_select", {
      templateId,
      isPremium: template?.isPremium ?? false,
      priceModel: template?.priceModel ?? "free",
    });
  }

  /** Load PDF.js from CDN (avoids webpack bundling the 3 MB library) */
  async function loadPdfJs() {
    const PDFJS_VERSION = "3.11.174";
    type PdfItem = { str?: string; transform?: number[]; width?: number };
    type PdfViewport = { width: number; height: number };
    type PdfRenderTask = { promise: Promise<void> };
    type PdfPage = {
      getTextContent: () => Promise<{ items: PdfItem[] }>;
      getViewport: (opts: { scale: number }) => PdfViewport;
      render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: PdfViewport }) => PdfRenderTask;
    };
    type PdfLib = {
      GlobalWorkerOptions: { workerSrc: string };
      getDocument: (src: { data: ArrayBuffer }) => {
        promise: Promise<{
          numPages: number;
          getPage: (n: number) => Promise<PdfPage>;
        }>;
      };
    };
    const w = window as Window & { pdfjsLib?: PdfLib };
    if (!w.pdfjsLib) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.js`;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load PDF.js from CDN"));
        document.head.appendChild(script);
      });
      w.pdfjsLib!.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`;
    }
    return w.pdfjsLib!;
  }

  function extractPdfLineText(items: Array<{ x: number; text: string }>): string {
    const sorted = items.sort((a, b) => a.x - b.x);
    return sorted
      .map((it, idx) => {
        if (idx === 0) return it.text;
        const prev = sorted[idx - 1];
        const gap = it.x - prev.x;
        return gap > 24 ? `  ${it.text}` : ` ${it.text}`;
      })
      .join("")
      .trim();
  }

  function buildLayoutAwarePageText(
    items: Array<{ x: number; y: number; text: string }>,
    pageWidth: number
  ): string {
    const lineBuckets = new Map<number, Array<{ x: number; text: string }>>();
    for (const item of items) {
      const key = Math.round(item.y / 3) * 3;
      const existing = lineBuckets.get(key) ?? [];
      existing.push({ x: item.x, text: item.text });
      lineBuckets.set(key, existing);
    }

    const lines = Array.from(lineBuckets.entries())
      .map(([y, lineItems]) => {
        const minX = Math.min(...lineItems.map((it) => it.x));
        return { y, minX, text: extractPdfLineText(lineItems) };
      })
      .filter((line) => line.text);

    if (!lines.length) return "";

    const starts = [...new Set(lines.map((l) => Math.round(l.minX / 8) * 8))].sort((a, b) => a - b);
    const splitThreshold = Math.max(120, pageWidth * 0.22);
    const columns: number[] = [];
    for (const start of starts) {
      const prev = columns[columns.length - 1];
      if (prev == null || Math.abs(start - prev) > splitThreshold) {
        columns.push(start);
      }
    }

    if (columns.length <= 1) {
      return lines
        .sort((a, b) => b.y - a.y)
        .map((line) => line.text)
        .join("\n");
    }

    const byColumn = new Map<number, typeof lines>();
    for (let idx = 0; idx < columns.length; idx++) byColumn.set(idx, []);

    for (const line of lines) {
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      for (let idx = 0; idx < columns.length; idx++) {
        const dist = Math.abs(line.minX - columns[idx]);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      }
      byColumn.get(bestIdx)!.push(line);
    }

    return columns
      .map((_, idx) =>
        (byColumn.get(idx) ?? [])
          .sort((a, b) => b.y - a.y)
          .map((line) => line.text)
          .join("\n")
          .trim()
      )
      .filter(Boolean)
      .join("\n\n");
  }

  /**
   * Extract text AND render page images from a PDF.
   * Images are used by OpenRouter vision models to handle formatted/multi-column layouts.
   * Text is included as a hint for text-selectable PDFs.
   */
  async function extractPdfData(file: File): Promise<{ text: string; layoutText: string; images: string[] }> {
    const pdfjsLib = await loadPdfJs();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const pageTexts: string[] = [];
    const layoutTexts: string[] = [];
    const images: string[] = [];
    // Only process first 3 pages — enough for any resume
    const pagesToProcess = Math.min(pdf.numPages, 3);

    for (let i = 1; i <= pagesToProcess; i++) {
      const page = await pdf.getPage(i);

      // ── Text extraction (best-effort for text-layer PDFs) ──
      const content = await page.getTextContent();
      const lineMap = new Map<number, { x: number; text: string }[]>();
      const positionedItems: Array<{ x: number; y: number; text: string }> = [];
      for (const item of content.items) {
        const str = item.str ?? "";
        if (!str.trim()) continue;
        const rawY = item.transform?.[5] ?? 0;
        const y = Math.round(rawY / 3) * 3;
        const x = item.transform?.[4] ?? 0;
        const existing = lineMap.get(y) ?? [];
        existing.push({ x, text: str });
        lineMap.set(y, existing);
        positionedItems.push({ x, y: rawY, text: str });
      }
      const sortedLines = Array.from(lineMap.entries())
        .sort((a, b) => b[0] - a[0])
        .map(([, items]) =>
          items
            .sort((a, b) => a.x - b.x) // left-to-right within each line
            .map((it) => it.text)
            .join(" ")
            .trim()
        )
        .filter(Boolean);
      pageTexts.push(sortedLines.join("\n"));

      const viewport = page.getViewport({ scale: 1.8 });
      const layoutText = buildLayoutAwarePageText(positionedItems, viewport.width);
      layoutTexts.push(layoutText || sortedLines.join("\n"));

      // ── Render page to canvas image for vision parsing ──
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        await page.render({ canvasContext: ctx, viewport }).promise;
        images.push(canvas.toDataURL("image/jpeg", 0.82));
      }
    }

    return { text: pageTexts.join("\n"), layoutText: layoutTexts.join("\n\n"), images };
  }

  async function handleFileUpload(file: File) {
    const templateToKeep = pendingTemplate || selectedTemplate;
    startFreshFlow(templateToKeep);
    setUploading(true);
    setUploadError("");
    setUploadMsgIdx(0);
    const msgInterval = setInterval(() => {
      setUploadMsgIdx((i) => (i + 1) % UPLOAD_MESSAGES.length);
    }, 2200);
    const isPdf = file.type === "application/pdf";

    try {
      let res: Response;

      if (isPdf) {
        const { text, layoutText, images } = await extractPdfData(file);
        res = await fetch("/api/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, layoutText, images }),
        });
      } else {
        // DOCX — send file to server, mammoth extracts server-side
        const form = new FormData();
        form.append("resume", file);
        res = await fetch("/api/parse", { method: "POST", body: form });
      }

      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Upload failed.");
        return;
      }
      setResumeData(data);
      setPrefilled(true);
      setShowPrefillBanner(true);
      setMode("form");
    } catch (err) {
      console.error(err);
      setUploadError("Failed to read the file. Please try again.");
    } finally {
      clearInterval(msgInterval);
      setUploading(false);
      setPendingTemplate(null);
    }
  }

  function renderStep() {
    switch (currentStep) {
      case "personal":   return <PersonalInfoStep />;
      case "experience": return <ExperienceStep />;
      case "education":  return <EducationStep />;
      case "skills":     return <SkillsStep />;
      case "preview":    return <PreviewStep />;
      default:           return <PersonalInfoStep />;
    }
  }

  // ── Hidden file input (shared between gate + form) ──────────────────────────
  const fileInput = (
    <input
      id="resume-upload-input"
      ref={fileRef}
      type="file"
      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) handleFileUpload(file);
        e.target.value = "";
      }}
    />
  );

  if (authReady && !isLoggedIn) {
    return (
      <div className="home-shell crp-shell relative isolate flex min-h-screen max-w-full flex-col bg-[#faf9f6] text-sm md:text-base">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
          <AuthGateCard
            sample="templates"
            title="Sign in to use the builder"
            description="Your resume workspace is tied to your account so you can save progress, import files, and keep edits in sync."
          />
        </main>
        <SiteFooter />
      </div>
    );
  }

  // ── Gate screen: Atelier Lookbook Structure ──────────────────────────────────
  if (mode === "gate") {
    return (
      <div className="home-shell crp-shell relative isolate flex min-h-screen max-w-full flex-col text-sm md:text-base">
        <SiteHeader />

        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-full border border-[#dfdacf] bg-white/80 shadow-xs">
            <FlowStrip activeStep={0} />
          </div>
        </div>

        {/* Sculpted Atelier Split Masthead */}
        <section className="px-4 pt-6 sm:px-6 lg:pt-8">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-8 xl:grid-cols-12">
            <ScrollReveal delayMs={40} className="py-4 xl:col-span-7 xl:pr-6">
              <span className="crp-badge">Template Studio</span>
              <h1 className="font-editorial mt-5 text-3xl font-bold leading-[1.06] tracking-tight text-[#181d27] sm:text-5xl">
                Design the resume first impression before you write a single line
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#414b5c]">
                Pick a template, import an existing resume, or start fresh — then move straight into the builder without changing your workflow.
              </p>

              {hasDraft && (
                <div className="mt-6 max-w-xl rounded-3xl border border-[#c3ddd0] bg-[#e8f3ee] p-4 sm:p-5" role="region" aria-label="Saved draft">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">Draft saved on this device</p>
                  <p className="mt-1.5 text-sm font-bold text-[#181d27]">
                    {resumeData.personalInfo.fullName?.trim() || "Untitled resume"}
                    {resumeData.personalInfo.jobTitle?.trim() ? ` · ${resumeData.personalInfo.jobTitle.trim()}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-[#414b5c]">
                    You were on {stepDetails[currentStep].title.toLowerCase()} with {completedChecks} of {qualityChecks.length} sections complete.
                  </p>
                  <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        setUploadKey((k) => k + 1);
                        setMode("form");
                      }}
                      className="crp-btn-primary min-h-[44px] px-5 py-2.5 text-sm"
                    >
                      Continue draft
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        reset();
                        setUploadKey((k) => k + 1);
                      }}
                      className="crp-btn-secondary min-h-[44px] px-5 py-2.5 text-sm"
                    >
                      Discard draft
                    </button>
                  </div>
                </div>
              )}

              {resumeHistory.length > 0 && (
                <div className="mt-6 max-w-md">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[#596377]" htmlFor="saved-resume-select">
                    Continue from a saved resume
                  </label>
                  <select
                    id="saved-resume-select"
                    className="crp-select"
                    defaultValue=""
                    onChange={(e) => {
                      const id = e.target.value;
                      if (!id) return;
                      const rec = resumeHistory.find((r) => r.id === id);
                      if (!rec) return;
                      setResumeData(rec.resumeSnapshot);
                      setMode("form");
                      goToStep("personal");
                      setPrefilled(true);
                      setShowPrefillBanner(true);
                    }}
                  >
                    <option value="">Load saved resume...</option>
                    {resumeHistory.map((r) => (
                      <option key={r.id} value={r.id}>{`${r.title} — ${new Date(r.createdAt).toLocaleDateString()}`}</option>
                    ))}
                  </select>
                </div>
              )}
            </ScrollReveal>

            <ScrollReveal
              delayMs={80}
              className="relative overflow-hidden rounded-[36px] border border-[#cfd7f0] bg-gradient-to-br from-[#eceffa] via-[#f4f6fc] to-[#e8f3ee] p-6 shadow-[0_20px_50px_-30px_rgba(24,29,39,0.16)] sm:p-7 xl:col-span-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2c3275]">Flow</p>
                  <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[#181d27]">Choose, import, edit</h2>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#cfd7f0] bg-white text-[#2c3275] shadow-xs">
                  <LayoutTemplate className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                {[
                  "Find a visual direction that matches your role and level.",
                  "Import an existing resume or move into a blank tailored draft.",
                  "Use the builder to refine content without losing template flexibility.",
                ].map((item, index) => (
                  <div key={item} className="flex items-start gap-3 rounded-2xl border border-[#cfd7f0]/90 bg-white/95 p-3.5 shadow-2xs">
                    <div className="font-editorial italic flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eceffa] text-xs font-bold text-[#2c3275]">
                      0{index + 1}
                    </div>
                    <p className="text-xs leading-relaxed text-[#414b5c] sm:text-sm">{item}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setMode("form")}
                  className="crp-btn-primary min-h-[44px] flex-1 px-5 py-2.5 text-sm"
                >
                  Skip to builder
                </button>
                <div className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-[#c3ddd0] bg-white px-4 py-2.5 text-center text-[11px] font-bold uppercase tracking-[0.1em] text-[#1b543f]">
                  {recommendedTemplateIds.length > 0 ? "Recommended templates available" : `${visibleTemplates.length} templates available`}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <main
          className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6"
          onPointerDownCapture={() => {
            galleryTouchedRef.current = true;
          }}
          onKeyDownCapture={() => {
            galleryTouchedRef.current = true;
          }}
        >
          <ScrollReveal delayMs={60}>
            <TemplateMatchmaker
              templates={templates.filter((t) => premiumEnabled || !t.isPremium)}
              onPreview={showTemplateInGallery}
              onUse={askStartPath}
            />
          </ScrollReveal>

          {/* Unified Filter Ribbon */}
          <ScrollReveal delayMs={90}>
            <section className="overflow-hidden rounded-3xl border border-[#dedad0] bg-[#f2f0ea]">
              <div className="flex flex-col justify-between gap-3 border-b border-[#dedad0] bg-white px-5 py-4 md:flex-row md:items-center">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2c3275]">Filter studio</p>
                  <p className="mt-0.5 text-sm text-[#414b5c]">Narrow the catalog without changing the underlying selection flow.</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { key: "recommended", label: "Recommended" },
                    { key: "all", label: "All" },
                    { key: "free", label: "Free" },
                    ...(premiumEnabled ? [{ key: "premium", label: "Premium" }] : []),
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setActiveTierFilter(f.key as TemplateTierFilter)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTierFilter === f.key
                          ? "border-[#181d27] bg-[#181d27] text-white"
                          : "border-[#dedad0] bg-[#faf9f6] text-[#414b5c] hover:border-[#181d27] hover:text-[#181d27]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 p-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { key: "all", label: "All Templates" },
                    { key: "simple", label: "Simple" },
                    { key: "modern", label: "Modern" },
                    { key: "one-column", label: "One column" },
                    { key: "with-photo", label: "With photo" },
                    { key: "professional", label: "Professional" },
                    { key: "ats", label: "ATS" },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() =>
                        setActiveFilter(
                          f.key as
                            | "all"
                            | "simple"
                            | "modern"
                            | "one-column"
                            | "with-photo"
                            | "professional"
                            | "ats"
                        )
                      }
                      className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        activeFilter === f.key
                          ? "border-[#cfd7f0] bg-[#eceffa] text-[#2c3275]"
                          : "border-[#dedad0] bg-white text-[#414b5c] hover:bg-[#faf9f6] hover:text-[#181d27]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <select
                    value={activeRoleCategory}
                    onChange={(event) => setActiveRoleCategory(event.target.value as RoleCategory)}
                    className="crp-select-compact rounded-xl border border-[#cbc7bc] bg-white py-2 pl-3.5 text-xs font-semibold text-[#181d27]"
                    aria-label="Filter by role category"
                  >
                    <option value="all">All role categories</option>
                    <option value="software">Software</option>
                    <option value="design">Design</option>
                    <option value="product">Product</option>
                    <option value="operations">Operations</option>
                    <option value="leadership">Leadership</option>
                  </select>

                  <select
                    value={activeLevelCategory}
                    onChange={(event) => setActiveLevelCategory(event.target.value as CareerLevel)}
                    className="crp-select-compact rounded-xl border border-[#cbc7bc] bg-white py-2 pl-3.5 text-xs font-semibold text-[#181d27]"
                    aria-label="Filter by level category"
                  >
                    <option value="all">All levels</option>
                    <option value="entry">Entry</option>
                    <option value="mid">Mid</option>
                    <option value="senior">Senior</option>
                  </select>
                </div>
              </div>
            </section>
          </ScrollReveal>

          {/* Two-Pane Atelier Lookbook */}
          <ScrollReveal delayMs={130}>
            {!!orderedTemplates.length && focusedTemplate && (
              <section className="space-y-6">
                <RecentTemplatesStrip
                  templates={templates}
                  recentIds={recentTemplateIds}
                  activeId={focusedTemplate.id}
                  onSelect={(id) => {
                    galleryTouchedRef.current = true;
                    showTemplateInGallery(id);
                  }}
                  onClear={clearRecentTemplates}
                />
                <div className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white shadow-[0_18px_48px_-32px_rgba(24,29,39,0.1)]">
                  <div className="flex flex-col gap-3 border-b border-[#dedad0] bg-[#faf9f6] p-5 md:flex-row md:items-end md:justify-between md:px-7">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#596377]">Template gallery</p>
                      <h4 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[#181d27] md:text-3xl">
                        A focused browsing layout with a persistent preview
                      </h4>
                      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#414b5c]">
                        Scroll the template column on the left while the large preview stays visible on the right — choose once it feels right.
                      </p>
                    </div>
                    <div className="inline-flex self-start rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#2c3275] md:self-auto">
                      {orderedTemplates.length} templates
                    </div>
                  </div>

                  <div className="grid divide-y divide-[#dedad0] xl:grid-cols-[minmax(300px,34%)_minmax(0,66%)] xl:min-h-[920px] xl:divide-x xl:divide-y-0">
                    {/* Left Catalog Index Rail */}
                    <div className="relative bg-[#faf9f6] p-4 xl:p-0">
                      <div className="xl:absolute xl:inset-0 xl:flex xl:flex-col xl:p-4">
                      <div className="mb-3 flex items-center justify-between gap-3 px-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#596377]">Templates</p>
                        <p className="hidden text-[10px] font-semibold text-[#596377] xl:block">
                          <kbd className="rounded border border-[#cbc7bc] bg-white px-1 font-sans">↑</kbd>{" "}
                          <kbd className="rounded border border-[#cbc7bc] bg-white px-1 font-sans">↓</kbd> to browse
                        </p>
                      </div>

                      <div
                        className="space-y-3 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:pr-2"
                        onKeyDown={onRailKeyDown}
                        onPointerEnter={() => {
                          galleryTouchedRef.current = true;
                        }}
                      >
                        {orderedTemplates.map((t) => {
                          const isFocused = focusedTemplate.id === t.id;

                          return (
                            <button
                              key={t.id}
                              type="button"
                              data-template-id={t.id}
                              onClick={() => focusTemplate(t.id, true)}
                              onPointerEnter={(event) => hoverFocusTemplate(t.id, event.pointerType)}
                              onPointerLeave={cancelHoverFocus}
                              onFocus={() => hoverFocusTemplate(t.id, "mouse")}
                              className={`crp-template-rail-item w-full rounded-2xl border p-3 text-left ${
                                isFocused
                                  ? "border-[#2c3275] bg-[#eceffa] shadow-xs"
                                  : "border-[#dedad0] bg-white hover:border-[#cbc7bc] hover:bg-[#f2f0ea]/60"
                              }`}
                            >
                              <div className="flex gap-3">
                                <div className="w-20 shrink-0 overflow-hidden rounded-xl border border-[#dedad0] bg-white p-1">
                                  <TemplatePreviewCard template={t} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {t.isPremium && <span className="crp-premium-badge">{t.premiumBadgeType ?? "Premium"}</span>}
                                    {t.atsScore != null && <span className="crp-ats-badge">ATS {t.atsScore}</span>}
                                    {recommendedTemplateIds.includes(t.id) && (
                                      <span className="crp-ai-pick-badge">
                                        <span className="text-[11px]">✨ Recommended</span>
                                      </span>
                                    )}
                                  </div>

                                  <p className="mt-2 truncate text-sm font-bold text-[#181d27]">{t.name}</p>
                                  <p className="mt-0.5 text-xs font-medium text-[#596377]">{t.style}</p>
                                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#414b5c]">{t.description}</p>

                                  <div className="mt-2 flex flex-wrap gap-1">
                                    {t.tags.slice(0, 2).map((tag) => (
                                      <span
                                        key={tag}
                                        className="rounded-full border border-[#dedad0] bg-white px-2 py-0.5 text-[10px] font-medium text-[#414b5c]"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="mt-3" onClick={(event) => event.stopPropagation()}>
                                    <AccentColorPicker templateId={t.id} onColorSelect={() => focusTemplate(t.id, true)} />
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      </div>
                    </div>

                    {/* Right Specimen Mat Stage */}
                    <div
                      ref={previewPanelRef}
                      className={`bg-[#f2f0ea]/65 p-5 transition-all duration-300 md:p-7 ${
                        previewPulse ? "ring-2 ring-[#3e3bb8] ring-inset" : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dedad0] pb-5">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2c3275]">Live preview</span>
                            {focusedTemplate.isPremium && (
                              <span className="crp-premium-badge">{focusedTemplate.premiumBadgeType ?? "Premium"}</span>
                            )}
                            {focusedTemplate.atsScore != null && <span className="crp-ats-badge">ATS {focusedTemplate.atsScore}</span>}
                            {recommendedTemplateIds.includes(focusedTemplate.id) && (
                              <span className="crp-ai-pick-badge">
                                <span className="text-[11px]">✨ Recommended</span>
                              </span>
                            )}
                          </div>
                          <h4 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-[#181d27] md:text-4xl">
                            {focusedTemplate.name}
                          </h4>
                          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#414b5c]">{focusedTemplate.description}</p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={surpriseMe}
                            className="crp-btn-secondary min-h-[48px] px-4 py-3 text-sm"
                          >
                            Surprise me
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCompare(focusedTemplate.id)}
                            aria-pressed={compareIds.includes(focusedTemplate.id)}
                            className={`min-h-[48px] rounded-full border px-4 py-3 text-sm font-semibold transition-colors ${
                              compareIds.includes(focusedTemplate.id)
                                ? "border-[#2c3275] bg-[#eceffa] text-[#2c3275]"
                                : "border-[#cbc7bc] bg-white text-[#414b5c] hover:border-[#181d27] hover:text-[#181d27]"
                            }`}
                          >
                            {compareIds.includes(focusedTemplate.id) ? "In comparison" : "Add to compare"}
                          </button>
                          <button
                            type="button"
                            onClick={() => askStartPath(focusedTemplate.id)}
                            className="crp-btn-primary min-h-[48px] px-6 py-3 text-sm"
                          >
                            Select this template
                          </button>
                        </div>
                      </div>

                      {hasDraft && (
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                          <div role="group" aria-label="Preview content" className="inline-flex rounded-full border border-[#cbc7bc] bg-white p-1">
                            {[
                              { value: false, label: "Sample content" },
                              { value: true, label: "My details" },
                            ].map((option) => {
                              const active = showMyDetails === option.value;
                              return (
                                <button
                                  key={option.label}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setUseMyDetails(option.value)}
                                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                                    active ? "bg-[#181d27] text-white" : "text-[#414b5c] hover:text-[#181d27]"
                                  }`}
                                >
                                  {option.label}
                                </button>
                              );
                            })}
                          </div>
                          {showMyDetails && (
                            <p className="text-[11px] font-medium text-[#596377]">Showing your saved draft in this template.</p>
                          )}
                        </div>
                      )}

                      <div key={`${focusedTemplate.id}-${showMyDetails ? "mine" : "sample"}`} className={`crp-template-stage rounded-3xl border border-[#dedad0] bg-[#eae7df] p-3 md:p-5 ${hasDraft ? "mt-3" : "mt-5"}`}>
                        <TiltStage>
                          {showMyDetails ? (
                            <FitResumePage
                              data={resumeData}
                              templateId={focusedTemplate.id}
                              accentColor={
                                selectedTemplate === focusedTemplate.id
                                  ? templateAccentColor
                                  : getDefaultTemplateAccent(focusedTemplate.id)
                              }
                            />
                          ) : (
                            <div className="rounded-2xl border border-[#dedad0] bg-white p-2 shadow-[0_24px_50px_-32px_rgba(24,29,39,0.22)]">
                              <TemplatePreviewCard template={focusedTemplate} />
                            </div>
                          )}
                        </TiltStage>
                      </div>

                      <div className="mt-5 grid gap-4 md:grid-cols-2">
                        <div className="rounded-2xl border border-[#cfd7f0] bg-[#eceffa] p-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2c3275]">Color options</p>
                              <p className="mt-1 text-xs text-[#414b5c]">Try the preset accents for this template before applying it.</p>
                            </div>
                            <AccentColorPicker templateId={focusedTemplate.id} />
                          </div>
                        </div>

                        <div className="rounded-2xl border border-[#dedad0] bg-white p-4">
                          <div className="flex flex-wrap gap-1.5">
                            {focusedTemplate.style?.trim() ? (
                              <span className="rounded-full border border-[#cfd7f0] bg-[#eceffa] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#2c3275]">
                                {focusedTemplate.style}
                              </span>
                            ) : null}
                            {focusedTemplate.tags.filter((tag) => tag?.trim()).slice(0, 4).map((tag) => (
                              <span key={tag} className="rounded-full border border-[#dedad0] bg-[#faf9f6] px-2.5 py-1 text-[10px] font-medium text-[#414b5c]">
                                {tag}
                              </span>
                            ))}
                          </div>

                          {!!focusedTemplate.recommendedFor?.length && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {focusedTemplate.recommendedFor.slice(0, 3).map((role) => (
                                <span key={role} className="rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-2.5 py-0.5 text-[10px] font-semibold text-[#1b543f]">
                                  {role}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {visibleTemplates.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[#cbc7bc] bg-[#f2f0ea] px-4 py-8 text-center text-sm text-[#414b5c]">
                No templates match your current filters.
              </div>
            )}

            {!!visibleTemplates.length && (
              <div className="mt-6 flex flex-col justify-between gap-2 rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] px-5 py-4 text-sm sm:flex-row sm:items-center">
                <p className="font-bold text-[#1b543f]">All templates are ATS-optimized and recruiter-approved.</p>
                <p className="text-xs text-[#414b5c]">You can change your template anytime. Your content remains safe.</p>
              </div>
            )}

            {fileInput}
          </ScrollReveal>
        </main>

        {compareIds.length > 0 && (
          <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
            <div
              role="region"
              aria-label="Template comparison tray"
              className="pointer-events-auto flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#2b3262] bg-[#1a2048] px-3 py-2 text-white shadow-[0_18px_40px_-18px_rgba(18,22,46,0.6)]"
            >
              {compareIds.map((id) => {
                const t = templates.find((item) => item.id === id);
                return (
                  <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-white/12 py-1 pl-3 pr-1.5 text-xs font-semibold">
                    {t?.name ?? id}
                    <button
                      type="button"
                      onClick={() => toggleCompare(id)}
                      aria-label={`Remove ${t?.name ?? id} from comparison`}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[10px] hover:bg-white/30"
                    >
                      ✕
                    </button>
                  </span>
                );
              })}
              {compareIds.length < 2 ? (
                <span className="px-2 text-xs text-white/75">Pick one more to compare</span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCompare(true)}
                  className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#181d27] hover:bg-[#eceffa]"
                >
                  Compare side by side
                </button>
              )}
            </div>
          </div>
        )}

        {showCompare && compareIds.length === 2 && (() => {
          const pair = compareIds.map((id) => templates.find((t) => t.id === id));
          if (!pair[0] || !pair[1]) return null;
          return (
            <TemplateCompare
              templates={[pair[0], pair[1]]}
              onClose={() => setShowCompare(false)}
              onChoose={(id) => {
                setShowCompare(false);
                askStartPath(id);
              }}
            />
          );
        })()}

        {uploading && (
          <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#181d27]/35 px-4">
            <div className="flex w-[calc(100vw-32px)] max-w-sm flex-col items-center gap-3 rounded-2xl border border-[#dedad0] bg-white px-4 py-5 shadow-xl md:px-6">
              <span className="inline-block animate-spin text-2xl text-[#3e3bb8]">⟳</span>
              <p className="text-center text-sm font-medium text-[#181d27] transition-all">
                {UPLOAD_MESSAGES[uploadMsgIdx]}
              </p>
            </div>
          </div>
        )}

        {uploadError && <p className="mx-auto mt-4 max-w-7xl px-6 text-sm text-[#b42318]">{uploadError}</p>}

        {showStartChoice && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#181d27]/40 px-4">
            <div className="w-[calc(100vw-32px)] max-w-md overflow-hidden rounded-3xl border border-[#dedad0] bg-white shadow-2xl">
              <div className="border-b border-[#cfd7f0] bg-[#eceffa] p-5">
                <h3 className="font-editorial text-xl font-bold text-[#181d27]">Template selected</h3>
                <p className="mt-1 text-sm text-[#414b5c]">
                  Great choice. Do you want to import an existing resume or start fresh with this template?
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 p-5">
                <button
                  type="button"
                  onClick={() => {
                    trackEvent("template_apply_attempt", { action: "import_resume", templateId: pendingTemplate || selectedTemplate });
                    if (pendingTemplate) setSelectedTemplate(pendingTemplate);
                    setShowStartChoice(false);
                    fileRef.current?.click();
                  }}
                  className="crp-btn-secondary min-h-[44px] w-full px-4 py-2.5 text-sm"
                >
                  Import Resume
                </button>
                <button
                  type="button"
                  onClick={() => {
                    trackEvent("template_apply_attempt", { action: "start_afresh", templateId: pendingTemplate || selectedTemplate });
                    startFreshFlow(pendingTemplate || selectedTemplate);
                    setShowStartChoice(false);
                    setMode("form");
                  }}
                  className="crp-btn-primary min-h-[44px] w-full px-4 py-2.5 text-sm"
                >
                  Start Afresh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowStartChoice(false);
                    setPendingTemplate(null);
                  }}
                  className="min-h-[44px] w-full px-4 py-2 text-sm font-medium text-[#596377] hover:text-[#181d27]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {previewTemplate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181d27]/45 px-4 py-6">
            <div className="max-h-full w-[calc(100vw-32px)] max-w-5xl overflow-y-auto overflow-x-hidden rounded-3xl border border-[#dedad0] bg-[#faf9f6] p-4 shadow-2xl md:p-6">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_1fr]">
                <div className="rounded-2xl border border-[#dedad0] bg-white p-2">
                  <TemplatePreviewCard template={previewTemplate} />
                </div>
                <div className="rounded-2xl border border-[#dedad0] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-editorial text-[24px] font-bold tracking-tight text-[#181d27] md:text-[30px]">{previewTemplate.name}</h3>
                    {previewTemplate.isPremium && <span className="crp-premium-badge">Premium</span>}
                  </div>
                  <p className="mt-1 break-words text-sm text-[#414b5c] md:text-base">{previewTemplate.description}</p>

                  {previewTemplate.atsScore != null ? (
                    <div className="mt-4 rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#1b543f]">Template ATS Confidence</p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <p className="text-sm font-semibold text-[#181d27]">ATS Score</p>
                        <span className="text-lg font-bold text-[#1b6349]">{previewTemplate.atsScore}</span>
                      </div>
                      <div className="mt-2 crp-score-meter">
                        <div
                          className="h-full rounded-full bg-[#1b6349]"
                          style={{ width: `${Math.min(100, Math.max(0, previewTemplate.atsScore))}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-[#596377]">No template selected. Please choose one.</p>
                  )}

                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#596377]">Strengths</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {previewTemplate.tags.map((tag: string) => (
                        <span key={tag} className="rounded-full border border-[#dedad0] bg-[#faf9f6] px-2.5 py-0.5 text-xs text-[#414b5c]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#596377]">Recommended Industries</p>
                    <p className="mt-1 text-sm text-[#181d27]">{previewTemplate.recommendedIndustries.join(", ")}</p>
                  </div>

                  <div className="mt-5 flex flex-col gap-2 md:flex-row">
                    <button
                      type="button"
                      className="crp-btn-primary min-h-[44px] w-full px-4 py-2 text-sm md:w-auto"
                      onClick={() => {
                        askStartPath(previewTemplate.id);
                        setPreviewTemplate(null);
                      }}
                    >
                      Use This Template
                    </button>
                    <button
                      type="button"
                      className="crp-btn-secondary min-h-[44px] w-full px-4 py-2 text-sm md:w-auto"
                      onClick={() => setPreviewTemplate(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <SiteFooter />
      </div>
    );
  }

  // ── Form screen: Compact Briefing Ribbon + Studio Spine + Paper Sheet ────────
  return (
    <div className="home-shell crp-shell relative isolate min-h-screen max-w-full overflow-x-clip bg-[#faf9f6] text-sm md:text-base">
      <SiteHeader />

      <FlowStrip activeStep={currentStep === "preview" ? 2 : 1} />

      {/* Compact Architectural Workspace Header + 3-Cell Ledger */}
      <section className="border-b border-[#dedad0] bg-[#faf9f6]">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
          <ScrollReveal delayMs={40}>
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <span className="crp-badge">Resume Builder</span>
                <h1 className="font-editorial mt-3 text-3xl font-bold leading-tight tracking-tight text-[#181d27] sm:text-4xl">
                  A cleaner editing workspace with the same workflow underneath.
                </h1>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#414b5c] sm:text-base">
                  Your step flow, parsing, and template logic stay the same. This shell just makes the editing workspace easier to scan and use.
                </p>
              </div>

              <div className="lg:col-span-5">
                {!prefilled && (
                  <button
                    type="button"
                    onClick={() => document.getElementById("resume-upload-input")?.click()}
                    disabled={uploading}
                    aria-busy={uploading}
                    className={`crp-btn-secondary mb-3 min-h-[46px] w-full px-5 py-2.5 text-sm ${
                      uploading ? "cursor-wait opacity-80" : ""
                    }`}
                  >
                    {uploading ? (UPLOAD_MESSAGES[uploadMsgIdx] ?? "Reading your resume...") : "Upload resume into this workspace"}
                  </button>
                )}
                <div className="grid grid-cols-3 divide-x divide-[#dedad0] overflow-hidden rounded-2xl border border-[#dedad0] bg-white">
                  <div className="p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">Current step</p>
                    <p className="mt-1 truncate text-xs font-bold text-[#181d27] sm:text-sm">{currentStepMeta.title}</p>
                  </div>
                  <div className="bg-[#eceffa]/55 p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#2c3275]">Template</p>
                    <p className="mt-1 truncate text-xs font-bold capitalize text-[#181d27] sm:text-sm">{selectedTemplate}</p>
                  </div>
                  <div className="bg-[#e8f3ee]/60 p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#1b543f]">Quality checks</p>
                    <p className="mt-1 text-xs font-bold text-[#181d27] sm:text-sm">{completedChecks}/5 completed</p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <section className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)] xl:items-start">
          {/* Persistent Left Studio Spine */}
          {/*
            Tablet and below: this wrapper dissolves (`contents`) so the step navigator sits above the editor
            and the status/suggestion cards drop below it. From xl up it is a real sticky side column, capped
            to the viewport and scrolling on its own so it can never cover the editor.
          */}
          <aside className="contents xl:sticky xl:top-24 xl:z-10 xl:block xl:max-h-[calc(100dvh-7rem)] xl:space-y-4 xl:self-start xl:overflow-y-auto xl:overscroll-contain xl:pr-1">
            <div className="order-1 rounded-3xl border border-[#dedad0] bg-white p-5 shadow-xs">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#596377]">Step navigator</p>
              <div className="hidden xl:block">
                <StepIndicator variant="vertical" />
              </div>
              <div className="xl:hidden">
                <StepIndicator />
              </div>
            </div>

            <div className="order-3 rounded-3xl border border-[#cfd7f0] bg-[#eceffa] p-5 xl:order-none">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2c3275]">Workspace status</p>
              <div className="mt-2.5">
                <DraftStatus />
              </div>
              <div className="mt-3 rounded-2xl border border-[#cfd7f0] bg-white p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">What you are editing</p>
                <p className="mt-1 text-sm font-bold text-[#181d27]">{currentStepMeta.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#414b5c]">{currentStepMeta.helper}</p>
              </div>

              <CompletenessMeter checks={qualityChecks} />

              <div className="mt-3 flex flex-wrap gap-1.5">
                {qualityChecks.map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                      item.done
                        ? "border-[#c3ddd0] bg-[#e8f3ee] text-[#1b543f]"
                        : "border-[#dedad0] bg-white text-[#596377]"
                    }`}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="order-3 rounded-3xl border border-[#c4dce9] bg-[#e9f3f8] p-5 xl:order-none">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1a4f66]">
                <Wand2 className="h-4 w-4" />
                AI suggestions
              </div>
              <div className="mt-3 space-y-2.5">
                {builderSuggestions.slice(0, 2).map((item) => (
                  <div key={item} className="rounded-2xl border border-[#c4dce9] bg-white p-3 text-xs leading-relaxed text-[#414b5c]">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Paper Editor Sheet */}
          <ScrollReveal delayMs={100} className="order-2 min-w-0 xl:order-none">
            <section className="min-w-0 space-y-4">
              {showPrefillBanner && (
                <div className="relative rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] p-4 text-sm">
                  <button
                    onClick={() => setShowPrefillBanner(false)}
                    aria-label="Dismiss"
                    className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-[#1b543f] hover:bg-white/60"
                  >
                    ✕
                  </button>

                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-bold text-[#1b6349]">✓</div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-[#1b543f]">Resume imported — fields pre-filled.</p>
                      <p className="mt-0.5 text-xs text-[#414b5c]">Review and edit below.</p>
                    </div>
                  </div>
                </div>
              )}

              {fileInput}

              <div
                className={
                  currentStep === "preview"
                    ? "max-w-full overflow-x-clip rounded-3xl border border-[#dedad0] bg-white p-5 shadow-xs md:p-7"
                    : "max-w-full overflow-x-clip rounded-3xl border border-[#dedad0] bg-white p-5 shadow-xs md:p-7 lg:p-8"
                }
                key={uploadKey}
              >
                {renderStep()}
              </div>
            </section>
          </ScrollReveal>
        </section>
      </main>

      {currentStep !== "preview" && <LivePreviewSheet />}

      {uploading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181d27]/45 px-4"
          aria-live="polite"
          aria-busy="true"
        >
          <div className="flex w-[calc(100vw-32px)] max-w-sm flex-col items-center gap-4 rounded-3xl border border-[#dedad0] bg-white px-6 py-7 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eceffa]">
              <span className="inline-block animate-spin text-2xl text-[#3e3bb8]">⟳</span>
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-[#181d27]">Importing your resume</p>
              <p className="mt-1 text-sm text-[#414b5c] transition-all">{UPLOAD_MESSAGES[uploadMsgIdx]}</p>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eae7df]">
              <div className="h-full animate-[pulse_1.8s_ease-in-out_infinite] rounded-full bg-[#3e3bb8]" style={{ width: "60%" }} />
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}

export default function CreatePage() {
  return (
    <Suspense fallback={null}>
      <CreatePageContent />
    </Suspense>
  );
}
