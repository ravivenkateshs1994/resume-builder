"use client";

import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/**
 * Gentle 3D tilt that follows the mouse over the large template preview. Mouse and pen only,
 * a few degrees at most, and skipped entirely for reduced-motion users.
 */
export function TiltStage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);

  function apply(rx: number, ry: number, glowX: number, glowY: number) {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--tilt-x", `${rx.toFixed(2)}deg`);
    node.style.setProperty("--tilt-y", `${ry.toFixed(2)}deg`);
    node.style.setProperty("--glow-x", `${glowX.toFixed(1)}%`);
    node.style.setProperty("--glow-y", `${glowY.toFixed(1)}%`);
  }

  function onMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => apply((0.5 - py) * 5, (px - 0.5) * 6, px * 100, py * 100));
  }

  function onLeave() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    apply(0, 0, 50, 30);
  }

  return (
    <div className={`crp-tilt-wrap ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="crp-tilt">
        {children}
        <span aria-hidden="true" className="crp-tilt-glow" />
      </div>
    </div>
  );
}
