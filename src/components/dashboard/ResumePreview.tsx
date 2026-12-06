"use client";

import React from "react";
import type { ResumeData } from "@/types/resume";

function deepSortedStringify(value: any): string {
  if (value === null) return "null";
  if (typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => deepSortedStringify(v)).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${deepSortedStringify((value as any)[k])}`).join(",")}}`;
}

export default function ResumePreview({ item, analyses, onOpen }: { item?: { id: string; title?: string; createdAt?: string; resumeData?: ResumeData }; analyses?: any[]; onOpen?: () => void }) {
  if (!item) {
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 rounded-3xl border border-[#dedad0] bg-white p-8 shadow-xs">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#cfd7f0] bg-[#eceffa] text-[#2c3275]">
          <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden="true">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="9" y1="13" x2="15" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="9" y1="17" x2="12" y2="17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <p className="text-sm font-bold text-[#181d27]">Select a resume to preview</p>
        <p className="text-xs text-[#596377]">Click any resume in the list</p>
      </div>
    );
  }

  const r = item.resumeData;
  const skills = r?.skills ?? [];
  const experience = r?.workExperience ?? [];

  return (
    <div className="rounded-3xl border border-[#dedad0] bg-white p-6 shadow-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-[#e2dfd7] pb-4">
        <div>
          <h3 className="font-editorial text-xl font-bold tracking-tight text-[#181d27]">
            {r?.personalInfo?.fullName || item.title || "Resume"}
          </h3>
          <p className="mt-0.5 text-xs text-[#596377]">
            {r?.personalInfo?.email ?? ""}{r?.personalInfo?.phone ? ` · ${r.personalInfo.phone}` : ""}
          </p>
          {item.createdAt && (
            <p className="mt-1 text-xs text-[#596377]">Saved {new Date(item.createdAt).toLocaleDateString()}</p>
          )}
        </div>

        <div className="flex flex-col items-center rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] px-5 py-3">
          <p className="text-xs font-bold uppercase tracking-wide text-[#1b543f]">ATS Score</p>
          {(() => {
            const rData = r ?? {};
            if (!analyses || analyses.length === 0) return <p className="font-editorial mt-1 text-3xl font-bold text-[#181d27]">—</p>;
            const targetKey = deepSortedStringify(rData);
            const match = analyses.find((a: any) => {
              try {
                return deepSortedStringify(a.resumeSnapshot ?? a.resume_snapshot ?? {}) === targetKey;
              } catch {
                return false;
              }
            });
            const score = match?.result?.atsScore ?? match?.analysis_result?.atsScore ?? null;
            if (score == null) return <p className="font-editorial mt-1 text-3xl font-bold text-[#181d27]">—</p>;
            return <p className="font-editorial mt-1 text-3xl font-bold text-[#181d27]">{score}</p>;
          })()}
        </div>
      </div>

      {/* Summary */}
      {r?.summary && (
        <p className="mt-4 text-sm leading-relaxed text-[#414b5c]">{r.summary}</p>
      )}

      {/* Skills & Experience */}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#596377]">Top Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {skills.slice(0, 12).map((s, i) => (
              <span key={i} className="rounded-full border border-[#cfd7f0] bg-[#eceffa] px-2.5 py-0.5 text-xs font-semibold text-[#2c3275]">{s}</span>
            ))}
            {skills.length === 0 && <p className="text-xs text-[#596377]">No skills listed.</p>}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#596377]">Experience</p>
          <div className="space-y-2">
            {experience.slice(0, 4).map((w: any) => (
              <div key={w.id} className="text-xs">
                <p className="font-semibold text-[#181d27]">{w.title || ""}{w.company ? ` — ${w.company}` : ""}</p>
                <p className="text-[#596377]">{w.startDate || ""}{w.endDate ? ` – ${w.endDate}` : ""}</p>
              </div>
            ))}
            {experience.length === 0 && <p className="text-xs text-[#596377]">No experience entries.</p>}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-6 flex justify-end border-t border-[#e2dfd7] pt-4">
        <button type="button" onClick={onOpen} className="crp-btn-primary px-5 py-2.5 text-sm font-semibold">Open in Builder</button>
      </div>
    </div>
  );
}
