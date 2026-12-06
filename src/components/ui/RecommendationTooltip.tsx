"use client";

type RecommendationTooltipProps = {
  id: string;
  reason: string;
  className?: string;
};

export default function RecommendationTooltip({ id, reason, className = "" }: RecommendationTooltipProps) {
  if (!reason) return null;

  return (
    <div className={`group/tooltip relative inline-flex ${className}`}>
      <button
        type="button"
        aria-label="Why this template is recommended"
        aria-describedby={id}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#cfd7f0] bg-[#eceffa] text-[11px] font-bold text-[#2c3275] shadow-xs transition-colors hover:bg-[#dfe5f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3e3bb8] md:h-5 md:w-5 md:min-h-0 md:min-w-0"
      >
        i
      </button>

      <div
        id={id}
        role="tooltip"
        className="pointer-events-none absolute right-0 top-[calc(100%+8px)] z-20 w-60 rounded-xl border border-[#dedad0] bg-white p-3 text-xs leading-relaxed text-[#414b5c] opacity-0 shadow-lg transition-opacity duration-200 group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100"
      >
        {reason}
      </div>
    </div>
  );
}
