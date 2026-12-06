"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  LineChart,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { AuthGateCard } from "@/components/AuthGateCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useResumeStore } from "@/store/resumeStore";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";

const analysisSignals = [
  "Role match scoring",
  "Missing skills detection",
  "Priority gap framing",
  "Learning path suggestions",
];

const premiumOutcomes = [
  {
    title: "Gap clarity",
    copy: "See where your current resume underperforms against the role before you spend time rewriting everything.",
    icon: Target,
    surface: "border-[#cfd7f0] bg-[#eceffa]",
    iconBox: "border-[#cfd7f0] bg-white text-[#2c3275]",
  },
  {
    title: "Recruiter signal",
    copy: "Surface the missing terms, weak proof points, and relevance gaps that hurt shortlist chances.",
    icon: LineChart,
    surface: "border-[#c4dce9] bg-[#e9f3f8]",
    iconBox: "border-[#c4dce9] bg-white text-[#1a4f66]",
  },
  {
    title: "Action plan",
    copy: "Turn the analysis into concrete next steps across resume content, skills, and learning priorities.",
    icon: BookOpen,
    surface: "border-[#c3ddd0] bg-[#e8f3ee]",
    iconBox: "border-[#c3ddd0] bg-white text-[#1b543f]",
  },
];

const processSteps = [
  {
    id: "01",
    title: "Bring your current resume",
    copy: "Upload a PDF or DOCX, or continue with the draft already built inside the product.",
    tone: "border-[#c4dce9] bg-[#e9f3f8]/65",
  },
  {
    id: "02",
    title: "Paste the target job description",
    copy: "The analyzer reads role expectations, vocabulary, and experience signals before comparing them to your profile.",
    tone: "border-[#cfd7f0] bg-[#eceffa]/65",
  },
  {
    id: "03",
    title: "Get a premium breakdown",
    copy: "Review match quality, missing capabilities, and the most efficient path to close the gap.",
    tone: "border-[#c3ddd0] bg-[#e8f3ee]/65",
  },
];

const storyFrames = [
  {
    eyebrow: "Signal quality",
    title: "Move beyond generic resume scoring.",
    copy: "This route is designed to answer a more useful question: what specifically is missing for this role, and what matters most right now?",
  },
  {
    eyebrow: "Decision support",
    title: "Use it before rewriting the resume blind.",
    copy: "Instead of editing everything, identify the gaps with the highest leverage, then refine only the sections that improve fit.",
  },
  {
    eyebrow: "Execution",
    title: "Turn analysis into a concrete improvement path.",
    copy: "The output is meant to guide next actions across resume content, skills, and the fastest learning moves to improve role alignment.",
  },
];

export default function GapAnalysisPage() {
  const { resumeData } = useResumeStore();
  const { isLoggedIn, authReady } = useSupabaseAuth();
  const hasBuilderResume = Boolean(
    resumeData && Object.keys(resumeData).length > 0 && resumeData.personalInfo?.fullName !== ""
  );
  const activeName = resumeData.personalInfo?.fullName || "your resume";

  if (authReady && !isLoggedIn) {
    return (
      <div className="home-shell crp-shell relative isolate flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12 text-sm sm:px-6 md:text-base">
        <AuthGateCard
          sample="report"
          title="Sign in to start gap analysis"
          description="Gap analysis is personalised to your resume and saved drafts. Sign in to unlock the analysis workspace."
        />
      </div>
    );
  }

  return (
    <div className="home-shell crp-shell relative isolate min-h-screen overflow-x-hidden text-sm text-[#181d27] md:text-base">
      {/* ── Band 1: Sculpted Editorial Briefing & Layered Engine Dossier ────── */}
      <section className="px-4 pb-12 pt-8 sm:px-6 lg:pb-16 lg:pt-12">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid items-center gap-10 xl:grid-cols-12">
            {/* Left Editorial Lead */}
            <ScrollReveal delayMs={40} className="xl:col-span-7 xl:pr-6">
              <span className="crp-badge">Career Intelligence</span>
              <h1 className="font-editorial mt-5 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-[#181d27] sm:text-5xl lg:text-[3.5rem]">
                Premium gap analysis for the role you want next.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#414b5c] md:text-lg">
                Compare your current profile against a target role, spot the missing signals quickly, and focus your next edits on the few changes most likely to improve fit.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/gap-analysis/analysis" className="crp-btn-primary min-h-[50px] px-7 py-3 text-sm md:text-base">
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Start analysis
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link href="/create" className="crp-btn-secondary min-h-[50px] px-7 py-3 text-sm md:text-base">
                  Refine resume in builder
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {analysisSignals.map((item, idx) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#1b543f]"
                  >
                    <span className="font-editorial italic text-[11px] opacity-75">0{idx + 1}</span>
                    {item}
                  </span>
                ))}
              </div>

              <p className="mt-5 text-xs text-[#596377] md:text-sm">
                PDF and DOCX supported. Start with your own file or continue from {hasBuilderResume ? activeName : "the in-app draft"}.
              </p>
            </ScrollReveal>

            {/* Right Layered Pastel Analysis Engine Dossier */}
            <ScrollReveal delayMs={90} className="relative xl:col-span-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 hidden -rotate-[1.5deg] rounded-[38px] border border-[#e6d7b3] bg-[#faf4e4] sm:block"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 hidden rotate-[1.1deg] rounded-[38px] border border-[#c3ddd0] bg-[#e8f3ee]/80 sm:block"
              />

              <div className="relative overflow-hidden rounded-[34px] border border-[#cfd7f0] bg-white shadow-[0_24px_56px_-30px_rgba(24,29,39,0.18)]">
                <div className="flex items-center justify-between gap-3 border-b border-[#cfd7f0] bg-gradient-to-r from-[#eceffa] to-[#e9f3f8] px-6 py-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2c3275]">Analysis engine</p>
                    <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[#181d27]">
                      What this review focuses on
                    </h2>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#cfd7f0] bg-white text-[#2c3275] shadow-xs">
                    <Sparkles className="h-5 w-5" />
                  </div>
                </div>

                <div className="divide-y divide-[#e2dfd7]">
                  <div className="bg-[#faf9f6] p-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#596377]">Current source</p>
                    <p className="mt-1.5 text-base font-bold text-[#181d27]">
                      {hasBuilderResume ? activeName : "In-app draft or imported resume"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#414b5c] sm:text-sm">
                      The engine compares your current profile structure, evidence, and skills against the target role.
                    </p>
                  </div>

                  <div className="divide-y divide-[#e2dfd7]">
                    {[
                      "Experience relevance and proof strength",
                      "Missing skills, tools, and domain keywords",
                      "ATS fit, recruiter readability, and learning direction",
                    ].map((item, index) => (
                      <div key={item} className="flex items-center gap-3.5 px-5 py-3.5">
                        <div className="font-editorial italic flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eceffa] text-xs font-bold text-[#2c3275]">
                          0{index + 1}
                        </div>
                        <p className="text-sm text-[#181d27]">{item}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#e8f3ee] p-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#1b543f]">
                      <ShieldCheck className="h-4 w-4" />
                      Focused, role-specific output
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#414b5c] sm:text-sm">
                      You get a sharper analysis when you paste the full job description instead of a short summary.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#e2dfd7] bg-white">
                    {[
                      { label: "Role fit", value: "Intentional" },
                      { label: "Keyword depth", value: "Targeted" },
                      { label: "Actionability", value: "High" },
                    ].map((item) => (
                      <div key={item.label} className="p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">{item.label}</p>
                        <p className="mt-1 text-sm font-bold text-[#181d27]">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── Band 2: Sculpted 3-Step Workflow Folio ─────────────────────────── */}
      <section className="px-4 py-12 sm:px-6 lg:py-18">
        <div className="mx-auto w-full max-w-7xl rounded-[40px] border border-[#dfdacf] bg-white/85 p-7 shadow-[0_24px_56px_-34px_rgba(24,29,39,0.14)] sm:p-10">
          <ScrollReveal delayMs={60}>
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="inline-block rounded-full border border-[#c4dce9] bg-[#e9f3f8] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1a4f66]">
                  Workflow
                </p>
                <h2 className="font-editorial mt-4 text-3xl font-bold tracking-tight text-[#181d27] sm:text-4xl">
                  Three deliberate steps from resume to role-fit clarity.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#414b5c] md:text-base">
                  Bring in your current resume, compare it to the role, and leave with a clearer sense of what to fix, emphasize, or learn next.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1b6349]" />
                    <p className="text-xs leading-relaxed text-[#181d27] sm:text-sm">
                      This route is best when you already know the role you want and need a sharper plan before tailoring the resume.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {processSteps.map((step, index) => (
                <ScrollReveal
                  key={step.id}
                  delayMs={90 + index * 70}
                  className={`relative overflow-hidden rounded-[28px] border p-6 sm:p-7 ${step.tone}`}
                >
                  <span
                    aria-hidden="true"
                    className="font-editorial pointer-events-none absolute -bottom-2 right-5 select-none text-6xl font-bold italic text-[#181d27]/8"
                  >
                    {step.id}
                  </span>
                  <div className="inline-flex rounded-full border border-white bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#2c3275] shadow-2xs">
                    Step {step.id}
                  </div>
                  <h3 className="font-editorial mt-4 text-2xl font-bold tracking-tight text-[#181d27]">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#414b5c]">{step.copy}</p>
                </ScrollReveal>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/gap-analysis/analysis" className="crp-btn-primary min-h-[48px] px-6 py-3 text-sm">
                Start analysis
              </Link>
              <Link href="/create" className="crp-btn-secondary min-h-[48px] px-6 py-3 text-sm">
                Return to resume builder
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── Band 3: Pastel Bento Outcomes ─────────────────────────────────── */}
      <section className="px-4 py-12 sm:px-6 lg:py-18">
        <div className="mx-auto w-full max-w-7xl">
          <ScrollReveal delayMs={70}>
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-4">
                <p className="inline-block rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#2c3275]">
                  Premium outcomes
                </p>
                <h2 className="font-editorial mt-4 text-3xl font-bold tracking-tight text-[#181d27] sm:text-4xl">
                  A role-fit briefing, not a checklist.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#414b5c] md:text-base">
                  Use this report to decide what to rewrite, what to learn, and which signals need stronger proof before tailoring your resume.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-3 lg:col-span-8">
                {premiumOutcomes.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <ScrollReveal key={item.title} delayMs={100 + index * 70}>
                      <article className={`score-metric-card h-full rounded-[32px] border p-6 ${item.surface}`}>
                        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl border shadow-2xs ${item.iconBox}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="font-editorial mt-5 text-2xl font-bold tracking-tight text-[#181d27]">{item.title}</h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#414b5c]">{item.copy}</p>
                      </article>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── Band 4: 3-Column Editorial Thesis Pavilions ───────────────────── */}
      <section className="px-4 pb-16 pt-8 sm:px-6 lg:pb-24">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid gap-5 lg:grid-cols-3">
            {storyFrames.map((frame, index) => (
              <ScrollReveal
                key={frame.title}
                delayMs={60 + index * 70}
                className="relative overflow-hidden rounded-[32px] border border-[#dfdacf] bg-white/90 p-7 shadow-xs sm:p-8"
              >
                <span
                  aria-hidden="true"
                  className="font-editorial pointer-events-none absolute right-6 top-4 select-none text-5xl italic text-[#181d27]/8"
                >
                  0{index + 1}
                </span>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#596377]">{frame.eyebrow}</p>
                <h3 className="font-editorial mt-3 text-2xl font-bold tracking-tight text-[#181d27]">{frame.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#414b5c]">{frame.copy}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
