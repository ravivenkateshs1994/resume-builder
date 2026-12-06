import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { GateSamplePreview, type GateSampleKind } from "@/components/GateSamplePreview";

interface AuthGateCardProps {
  title: string;
  description: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  className?: string;
  /** Optional teaser of what sits behind the gate, shown beside (desktop) or below (mobile) the card. */
  sample?: GateSampleKind;
}

export function AuthGateCard({
  title,
  description,
  primaryHref = "/login",
  primaryLabel = "Sign in",
  secondaryHref = "/",
  secondaryLabel = "Back to home",
  className = "",
  sample,
}: AuthGateCardProps) {
  const card = (
    <div className={`relative w-full max-w-lg ${className}`.trim()}>
      {/* Offset Pastel Backing Sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 -rotate-[1.6deg] rounded-[36px] border border-[#e6d7b3] bg-[#faf4e4]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rotate-[1.2deg] rounded-[36px] border border-[#c3ddd0] bg-[#e8f3ee]/80"
      />

      <div className="relative overflow-hidden rounded-[34px] border border-[#d6d1c4] bg-white shadow-[0_24px_56px_-28px_rgba(24,29,39,0.18)]">
        <div className="relative overflow-hidden border-b border-[#cfd7f0] bg-gradient-to-br from-[#eceffa] via-[#f4f6fc] to-[#e9f3f8] px-8 py-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#cfd7f0] bg-white text-[#2c3275] shadow-xs">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-editorial mt-4 text-2xl font-bold tracking-tight text-[#181d27] sm:text-3xl">{title}</h1>
        </div>
        <div className="p-8 text-center">
          <p className="text-sm leading-relaxed text-[#414b5c]">{description}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link href={primaryHref} className="crp-btn-primary inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm">
              {primaryLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={secondaryHref} className="crp-btn-secondary inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm">
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  if (!sample) return card;

  return (
    <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2 lg:gap-14">
      <div className="flex justify-center lg:justify-end">{card}</div>
      <div className="mx-auto w-full max-w-lg lg:mx-0">
        <GateSamplePreview kind={sample} />
      </div>
    </div>
  );
}
