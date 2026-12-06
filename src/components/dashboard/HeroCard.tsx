"use client";

import React from "react";
import Link from "next/link";
import { BarChart3, Sparkles, TrendingUp } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { getDashboardExperience, getPrimaryCTA, getPrimaryCTALink } from "@/lib/personalization";

interface Props {
  userName?: string;
}

export default function HeroCard({ userName }: Props) {
  const careerStage = useResumeStore((s) => s.careerStage);
  const exp = getDashboardExperience(careerStage);
  const cta = getPrimaryCTA(careerStage);
  const href = getPrimaryCTALink(careerStage);
  const widgets = exp.widgets.slice(0, 3);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#dedad0] bg-white shadow-xs">
      <div className="grid divide-y divide-[#dedad0] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="p-6 lg:col-span-7 lg:p-7">
          <div className="crp-badge inline-flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5" />
            Dashboard cockpit
          </div>

          <h2 className="font-editorial mt-3 text-2xl font-bold tracking-tight text-[#181d27] sm:text-3xl">
            {exp.heroTitle}
            {userName ? ` - ${userName}` : ""}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#414b5c]">{exp.heroSubtitle}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {widgets.map((widget) => (
              <span
                key={widget}
                className="rounded-full border border-[#c4dce9] bg-[#e9f3f8] px-3 py-1 text-[11px] font-semibold text-[#1a4f66]"
              >
                {widget}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link href={href} className="crp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm">
              {cta}
              <TrendingUp className="h-4 w-4" />
            </Link>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1b543f]">
              <BarChart3 className="h-3.5 w-3.5" />
              Live workspace
            </span>
          </div>
        </div>

        <div className="bg-[#eceffa]/65 p-5 lg:col-span-5 lg:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#596377]">Primary goal</p>
              <p className="mt-1 text-sm font-bold text-[#181d27]">{exp.primaryGoal}</p>
            </div>
            <div className="rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#1b543f]">
              Synced
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {widgets.map((widget, index) => {
              const percent = Math.max(68, 92 - index * 10);
              return (
                <div key={widget} className="rounded-xl border border-[#cfd7f0] bg-white p-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#414b5c]">
                    <span>{widget}</span>
                    <span className="tabular-nums text-[#181d27]">{percent}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-[#eae7df]">
                    <div
                      className="h-1.5 rounded-full bg-[#3e3bb8]"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#cfd7f0] bg-white p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#596377]">Signal depth</p>
              <p className="font-editorial mt-1 text-xl font-bold text-[#181d27]">High</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#414b5c]">Your latest data is rich enough to prioritize next steps.</p>
            </div>
            <div className="rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">Momentum</p>
              <p className="font-editorial mt-1 text-xl font-bold text-[#181d27]">Active</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#414b5c]">Keep the pipeline moving with the next recommended action.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
