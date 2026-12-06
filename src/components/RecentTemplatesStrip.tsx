"use client";

import { History } from "lucide-react";
import { TemplatePreviewCard } from "@/components/templates/templateGallery";
import type { TemplateCatalogItem } from "@/lib/templateCatalog";
import type { TemplateId } from "@/types/resume";

type Props = {
  templates: TemplateCatalogItem[];
  recentIds: TemplateId[];
  activeId: TemplateId | null;
  onSelect: (id: TemplateId) => void;
  onClear: () => void;
};

/** Quick way back to templates you looked at earlier. Hidden until there is something to show. */
export function RecentTemplatesStrip({ templates, recentIds, activeId, onSelect, onClear }: Props) {
  const items = recentIds
    .map((id) => templates.find((t) => t.id === id))
    .filter((t): t is TemplateCatalogItem => Boolean(t));

  if (items.length < 2) return null;

  return (
    <section
      aria-label="Recently viewed templates"
      className="flex flex-col gap-3 rounded-2xl border border-[#dedad0] bg-white px-4 py-3 sm:flex-row sm:items-center"
    >
      <div className="flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#596377]">
        <History className="h-3.5 w-3.5" aria-hidden="true" />
        Recently viewed
      </div>
      <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 sm:pb-0">
        {items.map((t) => {
          const active = t.id === activeId;
          return (
            <li key={t.id} className="shrink-0">
              <button
                type="button"
                onClick={() => onSelect(t.id)}
                aria-current={active ? "true" : undefined}
                className={`flex items-center gap-2 rounded-xl border py-1.5 pl-1.5 pr-3 text-left transition-colors ${
                  active
                    ? "border-[#2c3275] bg-[#eceffa]"
                    : "border-[#dedad0] bg-[#faf9f6] hover:border-[#cbc7bc] hover:bg-white"
                }`}
              >
                <span className="block w-9 overflow-hidden rounded-md" aria-hidden="true">
                  <TemplatePreviewCard template={t} />
                </span>
                <span className="text-xs font-bold text-[#181d27]">{t.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={onClear}
        className="shrink-0 self-start rounded-full px-3 py-1 text-[11px] font-semibold text-[#596377] hover:bg-[#f2f0ea] hover:text-[#181d27] sm:self-auto"
      >
        Clear
      </button>
    </section>
  );
}
