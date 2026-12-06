"use client";

import React from "react";

export default function ActivityTimeline({ items }: { items: any[] }) {
  if (!items || items.length === 0) {
    return (
      <div className="rounded-3xl border border-[#dedad0] bg-[#faf9f6] px-5 py-4 text-[#181d27]">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cfd7f0] bg-[#eceffa] text-[#2c3275]">
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
              <path d="M4 12h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <path d="M12 4v16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-[#181d27]">No recent activity yet</p>
            <p className="text-xs text-[#596377]">New resumes and analysis will appear here.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white p-5 text-[#181d27] shadow-xs">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#e2dfd7] pb-3">
        <h4 className="font-editorial text-base font-bold tracking-tight text-[#181d27]">Recent activity</h4>
        <span className="rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#1b543f]">
          Live
        </span>
      </div>

      <ol className="relative space-y-4 before:absolute before:left-[7px] before:top-1.5 before:h-[calc(100%-0.75rem)] before:w-px before:bg-[#dedad0]">
        {items.map((it) => {
          const isAnalysis = !!(it.result || it.jobDescription || it.targetRole);
          const score = isAnalysis ? (it.result?.score != null ? Math.round(it.result.score * 100) : null) : null;
          const label = isAnalysis
            ? it.targetRole || (it.jobDescription ? `${it.jobDescription.slice(0, 60)}...` : "Analysis")
            : it.resumeData?.personalInfo?.fullName || it.title || "Resume";
          const scoreColor =
            score == null
              ? ""
              : score >= 70
              ? "text-[#1b6349]"
              : score >= 45
              ? "text-[#8a5a10]"
              : "text-[#b42318]";

          return (
            <li key={it.id} className="relative flex items-start gap-4 pl-6">
              <div
                className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white ${
                  isAnalysis ? "bg-[#3e3bb8]" : "bg-[#1b6349]"
                } ring-2 ring-[#eceffa]`}
              />

              <div className="flex-1">
                <p className="text-sm font-semibold leading-tight text-[#181d27]">{label}</p>
                <p className="mt-0.5 text-xs text-[#596377]">{new Date(it.createdAt).toLocaleString()}</p>
              </div>

              {score != null && <span className={`text-sm font-bold tabular-nums ${scoreColor}`}>{score}%</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
