"use client";

import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AuthGateCard } from "@/components/AuthGateCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useResumeStore } from "@/store/resumeStore";
import { JobFeedPanel } from "@/components/jobs/JobFeedPanel";
import { getJobFeedSubtitle, getJobFeedTitle } from "@/lib/personalization";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";

export default function JobsPage() {
  const { isLoggedIn, authReady } = useSupabaseAuth();
  const careerStage = useResumeStore((s) => s.careerStage);
  const resumeData = useResumeStore((s) => s.resumeData);
  const hasResume = Boolean(
    resumeData.personalInfo.fullName || resumeData.skills.length || resumeData.workExperience.length
  );
  const resumeLocation = resumeData.personalInfo.location.trim();
  const feedTitle = getJobFeedTitle(careerStage);
  const feedSubtitle = getJobFeedSubtitle(careerStage);

  if (authReady && !isLoggedIn) {
    return (
      <div className="home-shell crp-shell relative isolate min-h-screen text-sm md:text-base">
        <SiteHeader />
        <main className="relative z-10 mx-auto flex min-h-[calc(100vh-140px)] w-full max-w-7xl items-center justify-center px-4 py-12 sm:px-6">
          <AuthGateCard
            sample="jobs"
            title="Sign in to view jobs"
            description="Job listings are personalised to your resume and career stage. Sign in to unlock your matched feed."
          />
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="home-shell crp-shell relative isolate min-h-screen text-sm text-[#181d27] md:text-base">
      <SiteHeader />

      {/* ── Sculpted Editorial Stage Masthead + Layered Snapshot Folio ─────── */}
      <section className="px-4 pt-8 sm:px-6 lg:pt-12">
        <div className="mx-auto w-full max-w-7xl">
          <ScrollReveal delayMs={40}>
            <div className="grid items-center gap-8 xl:grid-cols-12">
              <div className="xl:col-span-7 xl:pr-6">
                <span className="crp-badge inline-flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5" />
                  Role-aware job feed
                </span>
                <h1 className="font-editorial mt-5 max-w-3xl text-3xl font-bold leading-[1.06] tracking-tight text-[#181d27] sm:text-5xl">
                  {feedTitle}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#414b5c]">
                  {feedSubtitle}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link href="/create" className="crp-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm">
                    Improve resume
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/gap-analysis/analysis" className="crp-btn-secondary inline-flex items-center gap-2 px-6 py-3 text-sm">
                    Tailor against a job
                  </Link>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#181d27]">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c4dce9] bg-[#e9f3f8] px-3.5 py-1.5 text-[#1a4f66]">
                    <BriefcaseBusiness className="h-3.5 w-3.5" />
                    {careerStage === "FRESHER" ? "Internships and entry roles first" : "Experienced roles and career moves first"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-3.5 py-1.5 text-[#1b543f]">
                    <BriefcaseBusiness className="h-3.5 w-3.5" />
                    Resume match scoring
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cfd7f0] bg-[#eceffa] px-3.5 py-1.5 text-[#2c3275]">
                    <BriefcaseBusiness className="h-3.5 w-3.5" />
                    Save and tailor in one click
                  </span>
                </div>
              </div>

              <div className="relative xl:col-span-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 hidden -rotate-[1.4deg] rounded-[36px] border border-[#e6d7b3] bg-[#faf4e4] sm:block"
                />
                <div className="relative overflow-hidden rounded-[34px] border border-[#c4dce9] bg-white shadow-[0_24px_56px_-30px_rgba(24,29,39,0.16)]">
                  <div className="border-b border-[#c4dce9] bg-gradient-to-r from-[#e9f3f8] to-[#eceffa] px-6 py-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1a4f66]">Profile snapshot</p>
                  </div>

                  <div className="divide-y divide-[#e2dfd7]">
                    <div className="p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">Current stage</p>
                      <p className="font-editorial mt-1 text-2xl font-bold text-[#181d27]">
                        {careerStage === "FRESHER" ? "Fresher" : "Experienced"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#414b5c]">
                        {hasResume
                          ? "Your current resume data is being used to rank listings."
                          : "Build or import a resume to get sharper recommendations."}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-y divide-[#e2dfd7] bg-[#faf9f6]">
                      {[
                        { label: "Match type", value: "Skills + stage" },
                        { label: "Actions", value: "Save or tailor" },
                        {
                          label: "Best fit",
                          value: careerStage === "FRESHER" ? "Internship-first" : "Experienced roles + career moves",
                        },
                        { label: "Refresh", value: "Live fetch" },
                      ].map((item) => (
                        <div key={item.label} className="p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">{item.label}</p>
                          <p className="mt-1 text-xs font-bold text-[#181d27] sm:text-sm">{item.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white px-5 py-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">Location</p>
                      <p className="mt-0.5 text-xs font-bold text-[#181d27] sm:text-sm">{resumeLocation || "Enter in feed"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <JobFeedPanel compact={false} showSearch limit={8} />
      </main>
      <SiteFooter />
    </div>
  );
}
