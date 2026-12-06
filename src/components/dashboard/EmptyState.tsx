"use client";

import React from "react";
import { EmptyDocsArt } from "@/components/ui/Illustrations";

export default function EmptyState({ onCreate }: { onCreate?: () => void }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white p-6 shadow-xs sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1b543f]">
            Start here
          </div>
          <h3 className="font-editorial mt-4 text-2xl font-bold tracking-tight text-[#181d27]">Build the first version of your career workspace.</h3>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#414b5c]">
            Create your first tailored resume to unlock gap analysis, ATS scoring, and a cleaner next step for the role you want.
          </p>

          <button type="button" onClick={onCreate} className="crp-btn-primary mt-5 inline-flex w-full items-center justify-center px-5 py-3 text-sm font-semibold sm:w-auto">
            Create your first resume
          </button>
        </div>

        <div className="rounded-2xl border border-[#cfd7f0] bg-[#eceffa] p-5">
          <EmptyDocsArt className="mx-auto mb-4 h-32 w-auto" />
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              "Upload once",
              "Tailor faster",
              "Track progress",
            ].map((label, index) => (
              <div key={label} className="rounded-2xl border border-[#cfd7f0] bg-white p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#181d27] text-xs font-bold text-white">
                  0{index + 1}
                </div>
                <p className="mt-3 text-sm font-bold text-[#181d27]">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
