"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { ResumeData, TemplateId } from "@/types/resume";

const ResumeRenderer = dynamic(() => import("@/components/templates/ResumeRenderer"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse bg-[#f2f0ea]" aria-hidden="true" />,
});

/** Templates lay out on a page at most this wide (their own max-width). */
const PAGE_WIDTH = 780;
/** US Letter / A4 are both close to this height-to-width ratio. */
const PAGE_RATIO = 1.414;

type Props = {
  data: ResumeData;
  templateId: TemplateId;
  accentColor: string;
  className?: string;
};

/**
 * Renders a resume as a full paper sheet that always fits the width of its container.
 * It measures the container and scales the page to match, so the whole width is visible at
 * any screen size, and it keeps at least a full page of height so short resumes still read
 * as one complete sheet rather than a cropped block.
 */
export function FitResumePage({ data, templateId, accentColor, className = "" }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.62);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    const measure = () => {
      const width = node.clientWidth;
      if (width > 0) setScale(Math.min(1, width / PAGE_WIDTH));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className={`w-full ${className}`}>
      <div
        className="crp-keep-light mx-auto overflow-hidden bg-white shadow-[0_18px_40px_-24px_rgba(24,29,39,0.35)] ring-1 ring-[#dedad0]"
        style={{ width: PAGE_WIDTH * scale, minHeight: PAGE_WIDTH * PAGE_RATIO * scale }}
      >
        <div style={{ zoom: scale, width: PAGE_WIDTH }}>
          <ResumeRenderer data={data} templateId={templateId} accentColor={accentColor} />
        </div>
      </div>
    </div>
  );
}
