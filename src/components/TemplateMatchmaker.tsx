"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { TemplatePreviewCard } from "@/components/templates/templateGallery";
import type { TemplateCatalogItem } from "@/lib/templateCatalog";
import type { TemplateId } from "@/types/resume";
import {
  LEVEL_OPTIONS,
  ROLE_OPTIONS,
  VIBE_OPTIONS,
  matchTemplates,
  type MatchAnswers,
} from "@/lib/templateMatch";

type Props = {
  templates: TemplateCatalogItem[];
  /** Show a template in the large preview stage. */
  onPreview: (id: TemplateId) => void;
  /** Commit to a template (opens the import / start-fresh choice). */
  onUse: (id: TemplateId) => void;
};

function ChipGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
  step,
}: {
  legend: string;
  options: { value: T; label: string; hint?: string }[];
  value: T | null;
  onChange: (value: T) => void;
  step: number;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="flex items-center gap-2 text-xs font-bold text-[#181d27]">
        <span className="font-editorial flex h-6 w-6 items-center justify-center rounded-full bg-[#181d27] text-[11px] italic text-white">
          {step}
        </span>
        {legend}
      </legend>
      <div role="radiogroup" aria-label={legend} className="mt-2.5 flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              title={option.hint}
              onClick={() => onChange(option.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#2c3275] bg-[#2c3275] text-white shadow-xs"
                  : "border-[#cfd7f0] bg-white text-[#414b5c] hover:border-[#2c3275] hover:text-[#2c3275]"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * "Find my match": three plain questions turn into three ranked, explained template picks.
 * Purely a shortcut into the existing gallery: it only previews or selects catalog templates.
 */
export function TemplateMatchmaker({ templates, onPreview, onUse }: Props) {
  const [role, setRole] = useState<MatchAnswers["role"] | null>(null);
  const [level, setLevel] = useState<MatchAnswers["level"] | null>(null);
  const [vibe, setVibe] = useState<MatchAnswers["vibe"] | null>(null);

  const answered = [role, level, vibe].filter(Boolean).length;
  const results = useMemo(
    () => (role && level && vibe ? matchTemplates(templates, { role, level, vibe }, 3) : []),
    [templates, role, level, vibe]
  );

  function reset() {
    setRole(null);
    setLevel(null);
    setVibe(null);
  }

  return (
    <section
      aria-labelledby="matchmaker-title"
      className="overflow-hidden rounded-3xl border border-[#cfd7f0] bg-gradient-to-br from-[#eceffa] via-[#f4f6fc] to-[#e9f3f8]"
    >
      <div className="flex flex-col gap-3 border-b border-[#cfd7f0] bg-white/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-7">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#cfd7f0] bg-white text-[#3e3bb8]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2c3275]">Template matchmaker</p>
            <h2 id="matchmaker-title" className="font-editorial text-xl font-bold tracking-tight text-[#181d27] sm:text-2xl">
              Not sure which one fits? Answer three quick questions.
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#cfd7f0] bg-white px-3 py-1 text-[11px] font-bold text-[#2c3275]" aria-live="polite">
            {answered}/3 answered
          </span>
          {answered > 0 && (
            <button type="button" onClick={reset} className="crp-btn-secondary gap-1.5 px-3.5 py-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Start over
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-5">
          <ChipGroup legend="What kind of role are you going for?" options={ROLE_OPTIONS} value={role} onChange={setRole} step={1} />
          <ChipGroup legend="Where are you in your career?" options={LEVEL_OPTIONS} value={level} onChange={setLevel} step={2} />
          <ChipGroup legend="What should it feel like?" options={VIBE_OPTIONS} value={vibe} onChange={setVibe} step={3} />
        </div>

        <div aria-live="polite" className="min-w-0">
          {results.length === 0 ? (
            <div className="flex h-full min-h-[160px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#cfd7f0] bg-white/70 px-5 py-8 text-center">
              <p className="text-sm font-bold text-[#181d27]">Your top three will appear here</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#596377]">
                Pick an answer in each row and we will rank every template for you, with the reasons.
              </p>
            </div>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {results.map(({ template, percent, reasons }, index) => (
                <li
                  key={template.id}
                  className={`flex flex-col rounded-2xl border bg-white p-3 ${
                    index === 0 ? "border-[#2c3275] shadow-[0_14px_30px_-18px_rgba(44,50,117,0.45)]" : "border-[#dedad0]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                        index === 0 ? "bg-[#2c3275] text-white" : "border border-[#dedad0] bg-[#faf9f6] text-[#596377]"
                      }`}
                    >
                      {index === 0 ? "Best match" : `Pick ${index + 1}`}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[#1b543f]">{percent}% fit</span>
                  </div>

                  <div className="mx-auto mt-3 w-24 sm:w-full lg:w-28 xl:w-full">
                    <TemplatePreviewCard template={template} />
                  </div>

                  <p className="mt-3 text-sm font-bold text-[#181d27]">{template.name}</p>
                  <ul className="mt-1.5 flex flex-wrap gap-1">
                    {reasons.map((reason) => (
                      <li
                        key={reason}
                        className="rounded-full border border-[#c3ddd0] bg-[#e8f3ee] px-2 py-0.5 text-[10px] font-semibold text-[#1b543f]"
                      >
                        {reason}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 flex gap-1.5">
                    <button type="button" onClick={() => onPreview(template.id)} className="crp-btn-secondary flex-1 px-2 py-1.5 text-xs">
                      Preview
                    </button>
                    <button type="button" onClick={() => onUse(template.id)} className="crp-btn-primary flex-1 px-2 py-1.5 text-xs">
                      Use this
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
