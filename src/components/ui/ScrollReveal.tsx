"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  as?: ElementType;
  style?: CSSProperties;
};

export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  as,
  style,
}: ScrollRevealProps) {
  const Tag = as ?? "div";
  const ref = useRef<HTMLElement | null>(null);
  // Default visible for SSR & above-the-fold LCP; animate elements starting below viewport
  const [state, setState] = useState<"ssr" | "hidden" | "visible">("ssr");

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      setState("visible");
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setState("visible");
      return;
    }

    setState("hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        setState("visible");
        observer.unobserve(node);
      },
      { threshold: 0.01, rootMargin: "0px 0px 40px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const mergedStyle = { "--reveal-delay": `${delayMs}ms`, ...style } as CSSProperties;
  const stateClass =
    state === "hidden" ? "reveal" : state === "visible" ? "reveal is-visible" : "";

  return (
    <Tag
      ref={ref}
      className={`${stateClass} ${className}`.trim()}
      style={mergedStyle}
    >
      {children}
    </Tag>
  );
}
