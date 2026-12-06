import Image from "next/image";
import type { ReactNode } from "react";

export type PastelTone = "porcelain" | "alabaster" | "paper" | "periwinkle" | "sage" | "clay" | "sky" | "butter";

const TONE_CLASSES: Record<PastelTone, string> = {
  porcelain: "bg-[#faf9f6] border-[#e2dfd7] text-[#181d27]",
  alabaster: "bg-[#f2f0ea] border-[#dedad0] text-[#181d27]",
  paper: "bg-white border-[#e2dfd7] text-[#181d27]",
  periwinkle: "bg-[#eceffa] border-[#cfd7f0] text-[#181d27]",
  sage: "bg-[#e8f3ee] border-[#c3ddd0] text-[#181d27]",
  clay: "bg-[#f8efea] border-[#e5cfc2] text-[#181d27]",
  sky: "bg-[#e9f3f8] border-[#c4dce9] text-[#181d27]",
  butter: "bg-[#faf4e4] border-[#e6d7b3] text-[#181d27]",
};

/**
 * Architectural ink plinth that frames the unaltered Career Readiness logo
 * (which contains white typography on a transparent background) with crisp AAA contrast
 * against airy pastel headers, drawers, and footers.
 */
export function BrandLogoPlinth({
  size = "md",
  variant = "capsule",
  priority = false,
}: {
  size?: "sm" | "md" | "lg";
  variant?: "capsule" | "plinth" | "bare";
  priority?: boolean;
}) {
  const dims =
    size === "sm"
      ? "h-8 max-w-[150px] px-3.5 py-1.5"
      : size === "lg"
      ? "h-11 max-w-[210px] px-4 py-2"
      : "h-9 max-w-[172px] sm:h-10 sm:max-w-[194px] px-4 py-1.5";

  if (variant === "bare") {
    const bareDims =
      size === "sm"
        ? "h-8 max-w-[160px]"
        : size === "lg"
        ? "h-12 max-w-[240px]"
        : "h-10 max-w-[206px] lg:h-11 lg:max-w-[226px]";
    return (
      <div className={`inline-flex items-center ${bareDims}`}>
        <Image
          src="/career-readiness-desktop-logo.png"
          alt="Career Readiness"
          width={2172}
          height={724}
          className="h-full w-auto max-w-full object-contain"
          priority={priority}
        />
      </div>
    );
  }

  const shape =
    variant === "capsule"
      ? "rounded-full border border-[#2b3245] bg-[#181d27] shadow-[0_6px_18px_-8px_rgba(24,29,39,0.38)]"
      : "rounded-2xl border border-[#2a3142] bg-[#181d27] shadow-[0_4px_14px_-6px_rgba(24,29,39,0.28)]";

  return (
    <div
      className={`inline-flex items-center transition-transform duration-200 hover:scale-[1.015] ${shape} ${dims}`}
    >
      <Image
        src="/career-readiness-desktop-logo.png"
        alt="Career Readiness"
        width={2172}
        height={724}
        className="h-full w-auto max-w-full object-contain"
        priority={priority}
      />
    </div>
  );
}

export function EditorialBand({
  tone = "porcelain",
  bordered = true,
  className = "",
  children,
}: {
  tone?: PastelTone;
  bordered?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`relative ${TONE_CLASSES[tone]} ${bordered ? "border-b" : ""} ${className}`.trim()}
    >
      {children}
    </section>
  );
}

export function PastelSurface({
  tone = "paper",
  className = "",
  children,
}: {
  tone?: PastelTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border ${TONE_CLASSES[tone]} shadow-[0_1px_2px_rgba(24,29,39,0.03),0_12px_28px_-22px_rgba(24,29,39,0.08)] ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export function LedgerStrip({
  items,
  className = "",
}: {
  items: { label: string; value: ReactNode; sublabel?: string; tone?: PastelTone }[];
  className?: string;
}) {
  return (
    <div
      className={`grid overflow-hidden rounded-2xl border border-[#dedad0] bg-[#dedad0] gap-px sm:grid-cols-2 lg:grid-cols-${Math.min(
        items.length,
        5
      )} ${className}`.trim()}
    >
      {items.map((item, idx) => {
        const bg = item.tone ? TONE_CLASSES[item.tone].split(" ")[0] : "bg-white";
        return (
          <div key={`${item.label}-${idx}`} className={`${bg} px-5 py-4`}>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#596377]">
              {item.label}
            </p>
            <div className="mt-1.5 text-xl font-extrabold tracking-tight text-[#181d27]">
              {item.value}
            </div>
            {item.sublabel ? (
              <p className="mt-1 text-xs text-[#414b5c]">{item.sublabel}</p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
