"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Routes that are screenshotted or printed by the server must never animate. */
const STATIC_PREFIXES = ["/print", "/thumbnail-capture"];

/**
 * Soft fade-and-rise whenever the route changes. The animation only runs on opacity and a
 * small translate that ends at `none`, so it leaves no containing block behind for sticky or
 * fixed descendants once it finishes. Reduced-motion users get no animation (see globals.css).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  if (STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return <>{children}</>;
  }
  return (
    <div key={pathname} className="crp-page-enter">
      {children}
    </div>
  );
}
