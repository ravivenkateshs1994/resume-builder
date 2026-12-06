"use client";

import { useEffect, useRef, useState } from "react";
import { CountUpOnView } from "@/components/ui/CountUpOnView";

export type ScoreTone = { stroke: string; track: string; text: string; label: string };

/** Band a 0-100 score into a pastel-system tone. */
export function scoreTone(value: number): ScoreTone {
  if (value >= 75) return { stroke: "#1b6349", track: "#d4e9df", text: "#1b543f", label: "Strong" };
  if (value >= 50) return { stroke: "#3e3bb8", track: "#dde2f6", text: "#2c3275", label: "Developing" };
  return { stroke: "#b8543a", track: "#f1dfd6", text: "#733724", label: "Needs work" };
}

function clamp(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

/** Fires once when the element first scrolls into view. */
function useInViewOnce<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, seen] as const;
}

type ScoreRingProps = {
  value: number;
  /** Pixel size of the square gauge. */
  size?: number;
  stroke?: number;
  caption?: string;
  className?: string;
  /** Number only, no band label. Use for small rings (under about 100px). */
  compact?: boolean;
};

/** Animated circular gauge. The number counts up while the arc sweeps in. */
export function ScoreRing({ value, size = 132, stroke = 11, caption, className = "", compact = size < 100 }: ScoreRingProps) {
  const score = clamp(value);
  const tone = scoreTone(score);
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - (seen ? score : 0) / 100);

  return (
    <div
      ref={ref}
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${caption ? caption + ": " : ""}${Math.round(score)} out of 100, ${tone.label}`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={tone.track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone.stroke}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="crp-ring-arc"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <CountUpOnView
          end={score}
          durationMs={1100}
          className="font-editorial font-bold leading-none tracking-tight text-[#181d27]"
          style={{ fontSize: Math.round(size * (compact ? 0.32 : 0.3)) }}
        />
        {!compact && (
          <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: tone.text }}>
            {tone.label}
          </span>
        )}
      </div>
    </div>
  );
}

type ScoreBarProps = {
  label: string;
  value: number;
  className?: string;
  /** Hide the text row when the surrounding card already shows the label and number. */
  barOnly?: boolean;
};

/** Compact labelled bar used for per-category scores. */
export function ScoreBar({ label, value, className = "", barOnly = false }: ScoreBarProps) {
  const score = clamp(value);
  const tone = scoreTone(score);
  const [ref, seen] = useInViewOnce<HTMLDivElement>();

  return (
    <div ref={ref} className={className}>
      {!barOnly && (
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#596377]">{label}</p>
          <p className="text-sm font-bold tabular-nums" style={{ color: tone.text }}>
            {Math.round(score)}
          </p>
        </div>
      )}
      <div
        className="mt-2 h-2 overflow-hidden rounded-full"
        style={{ backgroundColor: tone.track }}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(score)}
      >
        <div
          className="crp-bar-fill h-full rounded-full"
          style={{ width: seen ? `${score}%` : "0%", backgroundColor: tone.stroke }}
        />
      </div>
    </div>
  );
}
