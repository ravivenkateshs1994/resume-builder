"use client";

import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function GapAnalysisLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#181d27]">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
