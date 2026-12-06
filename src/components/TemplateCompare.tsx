"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { TemplatePreviewCard } from "@/components/templates/templateGallery";
import type { TemplateCatalogItem } from "@/lib/templateCatalog";
import type { TemplateId } from "@/types/resume";

type Props = {
  templates: [TemplateCatalogItem, TemplateCatalogItem];
  onClose: () => void;
  onChoose: (id: TemplateId) => void;
};

const CATEGORY_LABEL: Record<string, string> = {
  simple: "Simple",
  modern: "Modern",
  professional: "Professional",
  ats: "ATS-first",
};
const LEVEL_LABEL: Record<string, string> = { entry: "Entry", mid: "Mid", senior: "Senior", all: "Any" };

/** Side-by-side comparison of two catalog templates. Read-only except for the choose buttons. */
export function TemplateCompare({ templates, onClose, onChoose }: Props) {
  const [a, b] = templates;
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  useEffect(() => {
    previouslyFocused.current = document.activeElement;
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      if (previouslyFocused.current instanceof HTMLElement) previouslyFocused.current.focus();
    };
  }, [onClose]);

  const rows: { label: string; value: (t: TemplateCatalogItem) => string; better?: (t: TemplateCatalogItem) => number }[] = [
    { label: "ATS score", value: (t) => (t.atsScore != null ? String(t.atsScore) : "n/a"), better: (t) => t.atsScore ?? 0 },
    { label: "Layout", value: (t) => CATEGORY_LABEL[t.category] ?? t.category },
    { label: "Career level", value: (t) => LEVEL_LABEL[t.levelCategory] ?? t.levelCategory },
    { label: "Best for", value: (t) => t.recommendedFor.slice(0, 2).join(", ") || "General use" },
    { label: "Plan", value: (t) => (t.isPremium ? "Premium" : "Free") },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181d27]/50 px-3 py-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-title"
        tabIndex={-1}
        className="max-h-full w-full max-w-5xl overflow-y-auto rounded-3xl border border-[#dedad0] bg-[#faf9f6] shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#dedad0] bg-white px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2c3275]">Compare templates</p>
            <h2 id="compare-title" className="font-editorial text-xl font-bold tracking-tight text-[#181d27] sm:text-2xl">
              {a.name} vs {b.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dedad0] bg-white text-[#414b5c] hover:border-[#181d27] hover:text-[#181d27]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
          {[a, b].map((t) => (
            <div key={t.id} className="rounded-2xl border border-[#dedad0] bg-[#f2f0ea]/70 p-3">
              <TemplatePreviewCard template={t} />
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="font-editorial text-lg font-bold text-[#181d27]">{t.name}</p>
                <button type="button" onClick={() => onChoose(t.id)} className="crp-btn-primary px-4 py-2 text-xs">
                  Choose {t.name}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 pb-6 sm:px-6">
          <div className="overflow-hidden rounded-2xl border border-[#dedad0] bg-white">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Differences between {a.name} and {b.name}
              </caption>
              <thead>
                <tr className="border-b border-[#dedad0] bg-[#faf9f6] text-[11px] font-bold uppercase tracking-[0.12em] text-[#596377]">
                  <th scope="col" className="px-4 py-2.5">Detail</th>
                  <th scope="col" className="px-4 py-2.5">{a.name}</th>
                  <th scope="col" className="px-4 py-2.5">{b.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2dfd7]">
                {rows.map((row) => {
                  const winner = row.better ? (row.better(a) === row.better(b) ? null : row.better(a) > row.better(b) ? a.id : b.id) : null;
                  return (
                    <tr key={row.label}>
                      <th scope="row" className="px-4 py-3 text-xs font-bold text-[#414b5c]">{row.label}</th>
                      {[a, b].map((t) => (
                        <td key={t.id} className={`px-4 py-3 text-[#181d27] ${winner === t.id ? "bg-[#e8f3ee]/70 font-bold text-[#1b543f]" : ""}`}>
                          {row.value(t)}
                          {winner === t.id ? <span className="sr-only"> (higher)</span> : null}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
