"use client";

import React from "react";

interface Stat {
  label: string;
  value: string | number;
  hint?: string;
  trend?: {
    direction: "up" | "down";
    value?: string | number;
  };
}

export default function StatCards({ stats }: { stats: Stat[] }) {
  const show = (stats || []).slice(0, 4);
  const tones = ["bg-white", "bg-[#eceffa]/65", "bg-[#e8f3ee]/65", "bg-[#e9f3f8]/65"];

  return (
    <div className="grid grid-cols-2 divide-x divide-y divide-[#dedad0] overflow-hidden rounded-3xl border border-[#dedad0] bg-white lg:grid-cols-4 lg:divide-y-0">
      {show.map((s, index) => (
        <div key={s.label} className={`p-4 sm:p-5 ${tones[index % tones.length]}`}>
          <div className="crp-metric-row">
            <div className="min-w-0">
              <div className="crp-metric-label truncate">{s.label}</div>
              <div className="font-editorial mt-2 truncate text-2xl font-bold capitalize text-[#181d27] sm:text-3xl">
                {s.value}
              </div>
            </div>
          </div>
          {s.hint ? <div className="mt-1 truncate text-xs text-[#596377]">{s.hint}</div> : null}
          {s.trend ? (
            <div className="crp-metric-trend mt-2">
              <span>{s.trend.direction === "up" ? "▲" : "▼"}</span>
              <span>{typeof s.trend.value === "number" ? `${s.trend.value}%` : s.trend.value}</span>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
