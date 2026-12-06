"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { TemplateThumbnail } from "@/components/template-gallery/TemplateThumbnail";
import { TEMPLATE_CATALOG } from "@/lib/templateCatalog";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  Clock3,
  Layers3,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-react";

const differentiators = [
  {
    title: "It shows the change, not just the score",
    description:
      "Use a live before-and-after view so people can instantly understand why a line should change and what the rewrite improves.",
  },
  {
    title: "It feels like a strategy console",
    description:
      "The interface is built around a job-to-interview workflow, with visible states that guide the user to the next action.",
  },
  {
    title: "It makes the product legible at a glance",
    description:
      "Color, motion, and hierarchy work together so the homepage feels more like an active product than a marketing page.",
  },
];

const audiencePanels = [
  {
    badge: "Students and Freshers",
    title: "Turn coursework and projects into strong professional proof.",
    description:
      "Translate internships, labs, and self-led work into impact statements that feel recruiter-ready.",
    points: [
      "Entry-level role matching",
      "Skill priorities by target role",
      "Interview starter prompts",
    ],
  },
  {
    badge: "Experienced Professionals",
    title: "Reframe your experience for stronger roles and better scope.",
    description:
      "Surface leadership, ownership, and outcome language while closing the gaps that matter for the next jump.",
    points: [
      "Promotion and switch readiness",
      "Leadership framing cues",
      "Targeted interview deep-dives",
    ],
  },
];

const SHOWCASE_IDS = ["modern", "classic", "executive", "creative"] as const;
const showcaseTemplates = SHOWCASE_IDS.map((id) => TEMPLATE_CATALOG.find((t) => t.id === id)).filter(
  (t): t is NonNullable<typeof t> => Boolean(t)
);

const previewStats = [
  { label: "Resume strength", value: 82, color: "#1b6349", bg: "#e8f3ee", border: "#c3ddd0" },
  { label: "Role fit", value: 74, color: "#1d5f75", bg: "#e9f3f8", border: "#c4dce9" },
  { label: "Interview readiness", value: 70, color: "#8a5a10", bg: "#faf4e4", border: "#e6d7b3" },
];

const workflowChips = [
  { label: "JD Scan", tone: "border-[#c4dce9] bg-[#e9f3f8] text-[#1a4f66]" },
  { label: "Resume Rewrite", tone: "border-[#e5cfc2] bg-[#f8efea] text-[#733724]" },
  { label: "Skill Gaps", tone: "border-[#cfd7f0] bg-[#eceffa] text-[#2c3275]" },
  { label: "Interview Preparation", tone: "border-[#c3ddd0] bg-[#e8f3ee] text-[#1b543f]" },
];

export default function LandingPage() {
  return (
    <div className="home-shell min-h-screen text-[#181d27]">
      <SiteHeader />

      {/* ── Band 1: Tactile Print-Atelier Hero & Layered Specimen Desk ───────── */}
      <section className="relative px-4 pb-16 pt-8 sm:px-6 lg:pb-24 lg:pt-12">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Manifesto Column */}
            <ScrollReveal delayMs={40} className="lg:col-span-6 lg:pr-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#cfd7f0] bg-white/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#2c3275] shadow-[0_4px_14px_-6px_rgba(44,50,117,0.18)]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#eceffa]">
                  <Sparkles className="h-3 w-3 text-[#3e3bb8]" />
                </span>
                A sharper way to prepare for jobs
              </div>

              <h1 className="font-editorial mt-7 max-w-xl text-[2.65rem] font-bold leading-[1.03] tracking-tight text-[#181d27] sm:text-6xl lg:text-[3.85rem]">
                Paste a job link. Get a stronger application in minutes.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#414b5c] sm:text-lg">
                Career Readiness turns a role description into a clear rewrite plan, a role-fit score, and the next move
                to make. It feels like a strategy console, not another resume form.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/create"
                  className="crp-btn-primary group inline-flex items-center justify-center gap-3 py-3 pl-7 pr-3 text-sm"
                >
                  <span>Start a scan</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>

              {/* Stitched Pastel Index Tabs */}
              <div className="mt-11">
                <div className="flex flex-wrap gap-2">
                  {workflowChips.map((chip, idx) => (
                    <span
                      key={chip.label}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold shadow-[0_2px_8px_-4px_rgba(24,29,39,0.08)] ${chip.tone}`}
                    >
                      <span className="font-editorial italic text-[11px] opacity-75">0{idx + 1}</span>
                      <span>{chip.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Right Layered Physical Specimen Desk */}
            <div className="relative lg:col-span-6">
              {/* Soft Pastel Atelier Aura + Rotated Backing Folios */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[44px] border border-[#cfd7f0]/80 bg-gradient-to-br from-[#eceffa] via-[#f6f4ed] to-[#e8f3ee] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] sm:-inset-5"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1 -top-5 bottom-6 hidden -rotate-[2.6deg] rounded-[34px] border border-[#e6d7b3] bg-[#faf4e4] shadow-[0_14px_30px_-18px_rgba(102,78,20,0.35)] sm:block"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 top-5 -bottom-5 hidden rotate-[2.2deg] rounded-[34px] border border-[#c3ddd0] bg-[#e8f3ee] shadow-[0_14px_30px_-18px_rgba(27,84,63,0.35)] sm:block"
              />

              <ScrollReveal
                delayMs={110}
                className="relative overflow-hidden rounded-[32px] border border-[#d6d1c4] bg-white shadow-[0_28px_65px_-34px_rgba(24,29,39,0.22)]"
              >
                {/* Looping scan beam: a purely decorative demo of the scan sweeping the page */}
                <div aria-hidden="true" className="crp-hero-beam pointer-events-none absolute inset-x-0 top-0 z-10 h-24" />

                {/* Specimen Folio Ribbon */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e1d7] bg-[#faf9f6] px-5 py-3.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3 py-1 font-bold text-[#2c3275]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#3e3bb8]" />
                      Live preview
                    </span>
                    <span className="font-editorial italic text-sm text-[#414b5c]">Job-to-offer workflow</span>
                  </div>
                  <span className="rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-3 py-1 font-bold text-[#1b543f]">
                    Updated just now
                  </span>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  {/* Role Header + Radial Conic Score Medallion */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#e6e2d8] bg-[#faf9f6] p-4 sm:px-5">
                    <div>
                      <p className="font-editorial text-xl font-bold text-[#181d27]">Senior Product Designer</p>
                      <p className="mt-1 text-xs font-medium text-[#596377]">Remote, product-led team, mid-level scope</p>
                    </div>

                    <div className="flex items-center gap-3 rounded-full border border-[#c3ddd0] bg-white py-1.5 pl-4 pr-2 shadow-xs">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">Role fit</span>
                      <div
                        className="crp-fit-ring flex h-11 w-11 items-center justify-center rounded-full p-[3px]"
                      >
                        <div className="flex h-full w-full items-center justify-center rounded-full bg-[#e8f3ee]">
                          <span className="font-editorial text-base font-bold text-[#181d27]">84</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3 Pastel Signal Tiles */}
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {previewStats.map((metric, metricIndex) => (
                      <div
                        key={metric.label}
                        className="rounded-2xl border p-3"
                        style={
                          {
                            backgroundColor: metric.bg,
                            borderColor: metric.border,
                          } as CSSProperties
                        }
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#181d27]">
                          <span className="truncate pr-1">{metric.label}</span>
                          <span className="font-editorial text-sm">{metric.value}/100</span>
                        </div>
                        <div className="mt-2 h-1.5 rounded-full bg-white/80">
                          <div
                            className="crp-loop-bar h-1.5 rounded-full"
                            style={
                              {
                                width: `${metric.value}%`,
                                backgroundColor: metric.color,
                                animationDelay: `${metricIndex * 0.35}s`,
                              } as CSSProperties
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Manuscript Redline Slip */}
                  <div className="rounded-3xl border border-[#e5e1d7] bg-[#faf9f6] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#2c3275]">
                        <Wand2 className="h-3.5 w-3.5 text-[#3e3bb8]" />
                        Rewrite preview
                      </div>
                      <span className="rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#1b543f]">
                        +31% impact signal
                      </span>
                    </div>

                    <div className="relative mt-3 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#e5cfc2] bg-[#f8efea] p-3.5">
                        <p className="font-editorial italic text-xs font-bold text-[#733724]">Before</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#414b5c]">
                          <span className="line-through decoration-[#b42318]/70 decoration-1">
                            Worked on onboarding process and reporting.
                          </span>
                        </p>
                      </div>
                      <div className="crp-after-glow rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] p-3.5">
                        <p className="font-editorial italic text-xs font-bold text-[#1b543f]">After</p>
                        <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#181d27]">
                          Improved onboarding completion by 31% by redesigning the handoff flow and tracking first-week drop-off.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Paired Pastel Footnotes */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[#c4dce9] bg-[#e9f3f8] p-4">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1a4f66]">
                        <BarChart3 className="h-3.5 w-3.5" />
                        Missing signals
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {["stakeholder alignment", "launch metrics", "research synthesis", "handoff ownership"].map(
                          (item) => (
                            <span
                              key={item}
                              className="rounded-full border border-[#c4dce9] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#1a4f66]"
                            >
                              {item}
                            </span>
                          )
                        )}
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#414b5c]">
                        The scan keeps the language concrete, so you know exactly which signals need more weight before you apply.
                      </p>
                    </div>

                    <div className="flex flex-col justify-between rounded-2xl border border-[#cfd7f0] bg-[#eceffa] p-4">
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2c3275]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Next move
                        </div>
                        <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#181d27]">
                          Add evidence for leadership, replace generic task language, and raise the match score with role-specific terms.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── Band 2: Sticky Editorial Manifesto + Staggered Pastel Cascade ────── */}
      <section className="px-4 py-14 sm:px-6 lg:py-24">
        <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Sticky Editorial Poster */}
          <ScrollReveal
            delayMs={40}
            className="relative overflow-hidden rounded-[36px] border border-[#e6d7b3] bg-gradient-to-br from-[#faf4e4] via-[#faf9f6] to-[#f8efea] p-8 sm:p-10 lg:col-span-5 lg:sticky lg:top-24"
          >
            <span aria-hidden="true" className="font-editorial pointer-events-none absolute right-6 top-4 select-none text-7xl italic text-[#664e14]/10">
              §
            </span>
            <p className="inline-block rounded-full border border-[#e6d7b3] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#664e14]">
              Why It Stands Out
            </p>
            <h2 className="font-editorial mt-5 text-3xl font-bold leading-[1.1] tracking-tight text-[#181d27] sm:text-4xl">
              Built to feel more like a product cockpit than a marketing site
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#414b5c] sm:text-base">
              The goal is not just to say what the platform does. It should show the job search loop, the transformation,
              and the next action in a way that feels immediate.
            </p>
          </ScrollReveal>

          {/* Staggered Sculptural Pastel Folios */}
          <div className="space-y-5 lg:col-span-7">
            {differentiators.map((item, index) => {
              const cardStyles = [
                {
                  card: "border-[#cfd7f0] bg-[#eceffa] lg:mr-10",
                  pill: "border-[#cfd7f0] bg-white text-[#2c3275]",
                  watermark: "text-[#2c3275]/12",
                },
                {
                  card: "border-[#c3ddd0] bg-[#e8f3ee] lg:ml-5 lg:mr-5",
                  pill: "border-[#c3ddd0] bg-white text-[#1b543f]",
                  watermark: "text-[#1b543f]/12",
                },
                {
                  card: "border-[#c4dce9] bg-[#e9f3f8] lg:ml-10",
                  pill: "border-[#c4dce9] bg-white text-[#1a4f66]",
                  watermark: "text-[#1a4f66]/12",
                },
              ][index % 3];

              return (
                <ScrollReveal
                  key={item.title}
                  as="article"
                  delayMs={70 + index * 80}
                  className={`relative overflow-hidden rounded-[32px] border p-7 transition-transform duration-300 hover:-translate-y-1 sm:p-8 ${cardStyles.card}`}
                >
                  <span
                    aria-hidden="true"
                    className={`font-editorial pointer-events-none absolute -bottom-3 right-6 select-none text-8xl font-bold italic leading-none ${cardStyles.watermark}`}
                  >
                    0{index + 1}
                  </span>

                  <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
                    <span
                      className={`font-editorial inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-lg font-bold italic shadow-xs ${cardStyles.pill}`}
                    >
                      0{index + 1}
                    </span>

                    <div className="max-w-xl">
                      <div className="inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#414b5c]">
                        <Layers3 className="h-3.5 w-3.5 text-[#3e3bb8]" />
                        Product signal
                      </div>
                      <h3 className="font-editorial mt-3 text-2xl font-bold text-[#181d27]">{item.title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#414b5c] sm:text-base">{item.description}</p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Band 3: Open Editorial Manuscript Spread (Before vs After) ───────── */}
      <section className="px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto w-full max-w-7xl">
          <div className="relative grid overflow-hidden rounded-[40px] border border-[#d6d1c4] bg-white p-2 shadow-[0_28px_65px_-34px_rgba(24,29,39,0.18)] sm:p-3 lg:grid-cols-2 lg:gap-3">
            {/* Left Manuscript Leaf: Apricot-Clay Tear-Sheet */}
            <ScrollReveal
              delayMs={50}
              className="rounded-[32px] border border-[#e5cfc2] bg-[#f8efea] p-7 sm:p-10 lg:pr-12"
            >
              <div className="flex items-center justify-between">
                <span className="inline-block rounded-full border border-[#e5cfc2] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#733724]">
                  Before
                </span>
                <span aria-hidden="true" className="font-editorial italic text-sm text-[#733724]">
                  I
                </span>
              </div>

              <h3 className="font-editorial mt-5 text-2xl font-bold text-[#181d27] sm:text-3xl">
                A generic bullet list
              </h3>

              <div className="mt-6 space-y-3.5 text-sm leading-relaxed text-[#414b5c]">
                {[
                  "Worked on onboarding process and supported reporting tasks.",
                  "Collaborated with the team and helped improve the workflow.",
                  "Assisted with stakeholder requests and weekly updates.",
                ].map((line) => (
                  <div
                    key={line}
                    className="flex items-start gap-3 rounded-2xl border border-[#e5cfc2] bg-white/85 p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f8efea] text-xs font-bold text-[#b42318]"
                    >
                      &times;
                    </span>
                    <p>{line}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            {/* Center Bookbinding Medallion */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:flex lg:items-center lg:justify-center"
              style={{ position: "absolute", inset: 0, zIndex: 20 }}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-[#181d27] text-white shadow-lg">
                <TrendingUp className="h-5 w-5 text-[#a9dcc4]" />
              </div>
            </div>

            {/* Right Manuscript Leaf: Celadon-Sage Final Proof */}
            <ScrollReveal
              delayMs={120}
              className="mt-2 rounded-[32px] border border-[#c3ddd0] bg-[#e8f3ee] p-7 sm:p-10 lg:mt-0 lg:pl-12"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-block rounded-full border border-[#c3ddd0] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">
                  After
                </span>
                <span aria-hidden="true" className="font-editorial italic text-sm text-[#1b543f]">
                  II
                </span>
              </div>

              <h3 className="font-editorial mt-5 text-2xl font-bold text-[#181d27] sm:text-3xl">
                A sharper, more credible story
              </h3>

              <div className="mt-6 space-y-3.5 text-sm leading-relaxed text-[#414b5c]">
                <div className="flex items-start gap-3 rounded-2xl border border-[#c3ddd0] bg-white p-4 shadow-xs">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1b6349]" />
                  <p>
                    <span className="font-bold text-[#181d27]">Reduced onboarding drop-off by 31%</span> by redesigning the
                    handoff flow and clarifying the first-week path.
                  </p>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-[#c3ddd0] bg-white p-4 shadow-xs">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1b6349]" />
                  <p>
                    <span className="font-bold text-[#181d27]">Improved weekly reporting</span> by standardizing the metrics
                    that stakeholders actually used.
                  </p>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-[#c3ddd0] bg-white p-4 shadow-xs">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1b6349]" />
                  <p>
                    <span className="font-bold text-[#181d27]">Closed the role gap faster</span> by focusing the resume on
                    evidence the target job expected to see.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── Band 3b: Real template specimens pulled from the existing catalog ── */}
      <section className="px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto w-full max-w-7xl">
          <ScrollReveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" delayMs={40}>
            <div>
              <p className="inline-block rounded-full border border-[#e5cfc2] bg-[#f8efea] px-4 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#733724]">
                Resume templates
              </p>
              <h2 className="font-editorial mt-4 max-w-2xl text-3xl font-bold leading-[1.1] tracking-tight text-[#181d27] sm:text-4xl">
                Pick a layout and watch it come together
              </h2>
            </div>
            <Link
              href="/create"
              className="crp-btn-secondary inline-flex items-center justify-center gap-2 self-start px-5 py-2.5 text-sm sm:self-auto"
            >
              Browse all templates
              <ArrowRight className="h-4 w-4" />
            </Link>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {showcaseTemplates.map((tpl, index) => {
              const tilt = ["-rotate-[1.2deg]", "rotate-[0.8deg]", "-rotate-[0.6deg]", "rotate-[1.4deg]"][index % 4];
              const tone = ["#eceffa", "#e8f3ee", "#faf4e4", "#f8efea"][index % 4];
              return (
                <ScrollReveal key={tpl.id} as="article" delayMs={60 + index * 70}>
                  <Link
                    href="/create"
                    className="group block rounded-[28px] border border-[#e2dfd7] p-3 transition-transform duration-300 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3e3bb8]"
                    style={{ backgroundColor: tone }}
                    aria-label={`${tpl.name} template`}
                  >
                    <div
                      className={`overflow-hidden rounded-2xl border border-[#d6d1c4] bg-white shadow-[0_18px_34px_-20px_rgba(24,29,39,0.35)] transition-transform duration-300 group-hover:rotate-0 ${tilt}`}
                    >
                      <TemplateThumbnail templateId={tpl.id} />
                    </div>
                    <div className="px-1.5 pb-1 pt-3.5">
                      <p className="font-editorial text-lg font-bold text-[#181d27]">{tpl.name}</p>
                      <p className="mt-0.5 text-xs leading-snug text-[#414b5c]">{tpl.description}</p>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Band 4: Sculpted Arch-Top Persona Pavilions ─────────────────────── */}
      <section className="px-4 py-14 sm:px-6 lg:py-24">
        <div className="mx-auto w-full max-w-7xl">
          <ScrollReveal className="mx-auto max-w-3xl text-center" delayMs={40}>
            <p className="inline-block rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-4 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">
              Who It Helps
            </p>
            <h2 className="font-editorial mt-4 text-3xl font-bold leading-[1.1] tracking-tight text-[#181d27] sm:text-5xl">
              Built for both first-time applicants and people making a strategic move
            </h2>
          </ScrollReveal>

          <div className="mt-12 grid gap-7 lg:grid-cols-2">
            {audiencePanels.map((panel, index) => {
              const isFirst = index === 0;
              return (
                <ScrollReveal
                  key={panel.badge}
                  as="article"
                  delayMs={70 + index * 90}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-t-[48px] rounded-b-[32px] border p-7 transition-transform duration-300 hover:-translate-y-1 sm:p-9 ${
                    isFirst
                      ? "border-[#c4dce9] bg-gradient-to-b from-[#e9f3f8] via-[#f3f8fb] to-white"
                      : "border-[#cfd7f0] bg-gradient-to-b from-[#eceffa] via-[#f4f6fc] to-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`font-editorial pointer-events-none absolute right-8 top-5 select-none text-7xl font-bold italic ${
                      isFirst ? "text-[#1a4f66]/10" : "text-[#2c3275]/10"
                    }`}
                  >
                    {isFirst ? "I" : "II"}
                  </span>

                  <div>
                    <div
                      className={`inline-flex items-center gap-2 rounded-full border bg-white px-4 py-1.5 text-xs font-bold shadow-xs ${
                        isFirst ? "border-[#c4dce9] text-[#1a4f66]" : "border-[#cfd7f0] text-[#2c3275]"
                      }`}
                    >
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {panel.badge}
                    </div>
                    <h3 className="font-editorial mt-6 max-w-lg text-2xl font-bold leading-snug text-[#181d27] sm:text-3xl">
                      {panel.title}
                    </h3>
                    <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#414b5c] sm:text-base">
                      {panel.description}
                    </p>
                  </div>

                  <ul className="mt-8 space-y-2.5">
                    {panel.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-3 rounded-full border border-[#e3dfd6] bg-white px-4 py-3 text-sm font-semibold text-[#181d27] shadow-[0_2px_8px_-4px_rgba(24,29,39,0.06)]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1b6349]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Band 5: Multi-Pastel Horizon Mosaic Poster ──────────────────────── */}
      <section className="px-4 pb-16 pt-8 sm:px-6 lg:pb-24">
        <div className="mx-auto w-full max-w-7xl">
          <div className="relative overflow-hidden rounded-[42px] border border-[#cfd7f0] bg-gradient-to-br from-[#eceffa] via-[#faf4e4]/75 to-[#e8f3ee] p-8 shadow-[0_26px_60px_-34px_rgba(24,29,39,0.2)] sm:p-12 lg:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/60 bg-white/35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 right-32 h-52 w-52 rounded-full border border-white/50 bg-[#e8f3ee]/50"
            />

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <p className="inline-flex items-center gap-2 rounded-full border border-[#cfd7f0] bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#2c3275] shadow-xs">
                  <Clock3 className="h-3.5 w-3.5" />
                  Make every application feel deliberate
                </p>
                <h2 className="font-editorial mt-5 max-w-2xl text-3xl font-bold leading-[1.08] tracking-tight text-[#181d27] sm:text-5xl">
                  Stop guessing what to fix. Show the right move right away.
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#414b5c] sm:text-base">
                  A good homepage should feel like a promise you can touch. This one should show the product, the
                  transformation, and the momentum in one glance.
                </p>
              </div>

              <div className="flex flex-col gap-3 rounded-[28px] border border-white/90 bg-white/85 p-5 shadow-sm backdrop-blur-xs sm:flex-row lg:col-span-4 lg:flex-col">
                <Link
                  href="/create"
                  className="crp-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm"
                >
                  Start a scan
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/gap-analysis"
                  className="crp-btn-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm"
                >
                  Explore gap analysis
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
