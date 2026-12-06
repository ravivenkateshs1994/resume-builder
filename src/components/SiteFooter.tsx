"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { BrandLogoPlinth } from "@/components/ui/EditorialPrimitives";

const COLUMNS = [
  {
    index: "01",
    title: "Platform",
    accent: "#c7d0ff",
    links: [
      { label: "Resume Builder", href: "/create" },
      { label: "Gap Analysis", href: "/gap-analysis" },
      { label: "Career Dashboard", href: "/dashboard" },
    ],
  },
  {
    index: "02",
    title: "Use Cases",
    accent: "#a9dcc4",
    links: [
      { label: "Students and Freshers" },
      { label: "Career Switchers" },
      { label: "Experienced Professionals" },
    ],
  },
  {
    index: "03",
    title: "Legal",
    accent: "#f0d99a",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
] as const;

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="px-3 pb-5 pt-6 sm:px-5">
      <div
        className="relative mx-auto w-full max-w-7xl overflow-hidden rounded-[36px] border border-[#2b3262] text-white shadow-[0_28px_60px_-30px_rgba(18,22,46,0.7)] sm:rounded-[44px]"
        style={{
          background:
            "radial-gradient(640px 320px at 0% 0%, rgba(124,108,255,0.26) 0%, transparent 70%), radial-gradient(520px 300px at 100% 100%, rgba(56,189,248,0.15) 0%, transparent 70%), linear-gradient(120deg, #12162e 0%, #1a2048 55%, #151a3b 100%)",
        }}
      >
        {/* Hairline sheen + faint drafting grid for texture */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse 80% 80% at 20% 0%, #000 20%, transparent 80%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 80% at 20% 0%, #000 20%, transparent 80%)",
          }}
        />
        <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          {/* Brand column */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div>
              <Link href="/" className="inline-flex items-center" aria-label="Career Readiness">
                <BrandLogoPlinth size="lg" variant="bare" />
                <span className="sr-only">Career Readiness</span>
              </Link>
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#d3d8ee]">
                Your career execution workspace for role-targeted resumes, skill-gap intelligence, and interview readiness.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p className="inline-block rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e4e8ff]">
                Analyze. Prioritize. Improve. Repeat.
              </p>
              <Link
                href="/create"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-bold text-[#181d27] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)] transition-all hover:bg-[#eceffa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a2048]"
              >
                Start a scan
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          {/* Link columns */}
          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7 lg:gap-0">
            {COLUMNS.map((col, i) => (
              <div
                key={col.title}
                className={`${i > 0 ? "sm:border-l sm:border-white/12 sm:pl-7" : ""} ${i < COLUMNS.length - 1 ? "lg:pr-7" : ""}`}
              >
                <span className="font-editorial text-sm italic" style={{ color: col.accent }}>
                  {col.index}
                </span>
                <h3 className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: col.accent }}>
                  {col.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {"href" in link ? (
                        <Link
                          href={link.href}
                          className="inline-block text-sm font-semibold text-white/90 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#151a3b]"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <span className="text-sm font-medium text-[#d3d8ee]">{link.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="relative flex flex-col items-start justify-between gap-4 border-t border-white/12 px-7 py-5 sm:flex-row sm:items-center sm:px-10 lg:px-12">
          <p className="text-xs font-medium text-[#b9c0dc]">
            &copy; {currentYear} Career Readiness Platform. Built for high-intent job seekers.
          </p>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2f6d57] bg-[#1b6349]/25 px-3.5 py-1 text-xs font-bold text-[#bfeedb]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#4ade9c]" />
              Systems Operational
            </span>
            <button
              type="button"
              aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
