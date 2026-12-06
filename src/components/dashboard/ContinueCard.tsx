"use client";

import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { draftHasContent, useResumeStore } from "@/store/resumeStore";
import { ScoreRing } from "@/components/ui/ScoreViz";
import { ScanArt } from "@/components/ui/Illustrations";

type Props = {
  /** Latest scan score on a 0-100 scale, if the user has run a scan. */
  latestScore: number | null;
  latestScanDate?: string | null;
  /** Title of the newest saved resume, if any. */
  latestResumeTitle?: string | null;
};

const STEP_LABEL: Record<string, string> = {
  personal: "Personal details",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  preview: "Review and export",
};

/** "Continue where you left off": the local draft, the newest saved resume and the latest scan. */
export default function ContinueCard({ latestScore, latestScanDate, latestResumeTitle }: Props) {
  const resumeData = useResumeStore((s) => s.resumeData);
  const currentStep = useResumeStore((s) => s.currentStep);
  const hasDraft = draftHasContent(resumeData);

  const draftName = resumeData.personalInfo.fullName?.trim() || "Untitled resume";
  const draftHref = `/create?step=${hasDraft ? currentStep : "personal"}`;

  return (
    <div className="grid overflow-hidden rounded-3xl border border-[#dedad0] bg-white shadow-xs md:grid-cols-2 md:divide-x md:divide-[#dedad0]">
      <div className="flex items-center gap-4 bg-[#e8f3ee]/55 p-5 sm:p-6">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#c3ddd0] bg-white text-[#1b6349]">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">Continue where you left off</p>
          {hasDraft ? (
            <>
              <p className="mt-1 truncate text-sm font-bold text-[#181d27]">{draftName}</p>
              <p className="mt-0.5 truncate text-xs text-[#414b5c]">
                Draft saved on this device · {STEP_LABEL[currentStep] ?? "Builder"}
              </p>
            </>
          ) : latestResumeTitle ? (
            <>
              <p className="mt-1 truncate text-sm font-bold text-[#181d27]">{latestResumeTitle}</p>
              <p className="mt-0.5 text-xs text-[#414b5c]">Your newest saved resume</p>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm font-bold text-[#181d27]">No draft yet</p>
              <p className="mt-0.5 text-xs text-[#414b5c]">Pick a template and start your first resume.</p>
            </>
          )}
        </div>
        <Link
          href={hasDraft ? draftHref : "/create"}
          className="crp-btn-primary shrink-0 gap-1.5 px-4 py-2 text-xs"
        >
          {hasDraft ? "Resume" : "Open builder"}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="flex items-center gap-4 bg-[#eceffa]/55 p-5 sm:p-6">
        {latestScore !== null ? (
          <ScoreRing value={latestScore} size={76} stroke={8} caption="Latest scan" />
        ) : (
          <ScanArt className="h-20 w-auto shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#2c3275]">Latest scan</p>
          <p className="mt-1 text-sm font-bold text-[#181d27]">
            {latestScore !== null ? "Your most recent readiness score" : "No scan yet"}
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs text-[#414b5c]">
            {latestScore !== null
              ? latestScanDate
                ? `Scanned ${latestScanDate}`
                : "Run a new scan after each major edit"
              : "Score a resume against a target role to see where it stands."}
          </p>
        </div>
        <Link href="/gap-analysis/analysis" className="crp-btn-secondary shrink-0 gap-1.5 px-4 py-2 text-xs">
          {latestScore !== null ? "New scan" : "Start a scan"}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
