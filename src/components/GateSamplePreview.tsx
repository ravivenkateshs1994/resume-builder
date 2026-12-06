import type { ReactNode } from "react";
import { BriefcaseBusiness, MapPin, Target } from "lucide-react";
import { TemplateThumbnail } from "@/components/template-gallery/TemplateThumbnail";

export type GateSampleKind = "report" | "templates" | "jobs";

function SampleFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className="relative overflow-hidden rounded-[32px] border border-[#d6d1c4] bg-white/90 shadow-[0_24px_56px_-30px_rgba(24,29,39,0.22)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#e5e1d7] bg-[#faf9f6] px-5 py-3 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6d7b3] bg-[#faf4e4] px-3 py-1 font-bold text-[#664e14]">
          {label}
        </span>
        <span className="font-editorial text-sm italic text-[#414b5c]">Illustrative data</span>
      </div>
      <div className="relative p-5 sm:p-6">
        {children}
        {/* Fade the lower edge so it reads as a teaser, not a real result */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent"
        />
      </div>
    </section>
  );
}

function ReportSample() {
  const bars = [
    { label: "Experience relevance", value: 78, color: "#1b6349", bg: "#e8f3ee", border: "#c3ddd0" },
    { label: "Keyword depth", value: 64, color: "#1d5f75", bg: "#e9f3f8", border: "#c4dce9" },
    { label: "Proof strength", value: 71, color: "#8a5a10", bg: "#faf4e4", border: "#e6d7b3" },
  ];
  return (
    <SampleFrame label="Sample report">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#e6e2d8] bg-[#faf9f6] p-4">
        <div>
          <p className="font-editorial text-lg font-bold text-[#181d27]">Product Analyst</p>
          <p className="mt-0.5 text-xs font-medium text-[#596377]">Match against a target role</p>
        </div>
        <div className="flex items-center gap-3 rounded-full border border-[#c3ddd0] bg-white py-1.5 pl-4 pr-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1b543f]">Role fit</span>
          <div
            className="flex h-11 w-11 items-center justify-center rounded-full p-[3px]"
            style={{ background: "conic-gradient(#1b6349 78%, #e2dfd7 0)" }}
          >
            <div className="flex h-full w-full items-center justify-center rounded-full bg-[#e8f3ee]">
              <span className="font-editorial text-base font-bold text-[#181d27]">78</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-2.5">
        {bars.map((b) => (
          <div key={b.label} className="rounded-2xl border p-3" style={{ backgroundColor: b.bg, borderColor: b.border }}>
            <div className="flex items-center justify-between text-[11px] font-bold text-[#181d27]">
              <span>{b.label}</span>
              <span className="font-editorial text-sm">{b.value}/100</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-white/80">
              <div className="h-1.5 rounded-full" style={{ width: `${b.value}%`, backgroundColor: b.color }} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 pb-8">
        {["stakeholder alignment", "SQL depth", "experiment design"].map((s) => (
          <span
            key={s}
            className="inline-flex items-center gap-1 rounded-full border border-[#c4dce9] bg-[#e9f3f8] px-2.5 py-0.5 text-[11px] font-semibold text-[#1a4f66]"
          >
            <Target className="h-3 w-3" aria-hidden="true" />
            {s}
          </span>
        ))}
      </div>
    </SampleFrame>
  );
}

function TemplatesSample() {
  const tpls = ["modern", "classic", "executive"] as const;
  const tones = ["#eceffa", "#e8f3ee", "#faf4e4"];
  const tilts = ["-rotate-[1.4deg]", "rotate-[0.6deg]", "rotate-[1.6deg]"];
  return (
    <SampleFrame label="Sample templates">
      <div className="grid grid-cols-3 gap-3 pb-8">
        {tpls.map((id, i) => (
          <div key={id} className="rounded-2xl border border-[#e2dfd7] p-2" style={{ backgroundColor: tones[i] }}>
            <div className={`overflow-hidden rounded-xl border border-[#d6d1c4] bg-white shadow-md ${tilts[i]}`}>
              <TemplateThumbnail templateId={id} />
            </div>
            <p className="font-editorial mt-2 px-1 text-sm font-bold capitalize text-[#181d27]">{id}</p>
          </div>
        ))}
      </div>
    </SampleFrame>
  );
}

function JobsSample() {
  const jobs = [
    { title: "Product Designer", meta: "Remote", fit: 88, tone: "#e8f3ee", border: "#c3ddd0" },
    { title: "UX Researcher", meta: "Hybrid", fit: 81, tone: "#e9f3f8", border: "#c4dce9" },
    { title: "Design Systems Lead", meta: "On-site", fit: 74, tone: "#eceffa", border: "#cfd7f0" },
  ];
  return (
    <SampleFrame label="Sample matches">
      <ul className="space-y-2.5 pb-8">
        {jobs.map((j) => (
          <li
            key={j.title}
            className="flex items-center justify-between gap-3 rounded-2xl border p-3.5"
            style={{ backgroundColor: j.tone, borderColor: j.border }}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/80 bg-white text-[#2c3275]">
                <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#181d27]">{j.title}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#414b5c]">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {j.meta}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/80 bg-white px-2.5 py-1 text-xs font-bold text-[#181d27]">
              {j.fit}% fit
            </span>
          </li>
        ))}
      </ul>
    </SampleFrame>
  );
}

export function GateSamplePreview({ kind }: { kind: GateSampleKind }) {
  if (kind === "templates") return <TemplatesSample />;
  if (kind === "jobs") return <JobsSample />;
  return <ReportSample />;
}
