"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import MobileNav from "./MobileNav";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import { useScrollDepth } from "@/hooks/useScrollDepth";
import { useState, useRef, useEffect, memo } from "react";
import { BrandLogoPlinth } from "@/components/ui/EditorialPrimitives";

const NAV_ITEMS = [
  { href: "/", label: "Home", dot: "bg-[#3e3bb8]", match: (p: string) => p === "/" },
  { href: "/create", label: "Resume Builder", dot: "bg-[#1b6349]", match: (p: string) => p.startsWith("/create") },
  { href: "/jobs", label: "Jobs", dot: "bg-[#1d5f75]", match: (p: string) => p.startsWith("/jobs") },
  { href: "/gap-analysis", label: "Gap Analysis", dot: "bg-[#9c4c33]", match: (p: string) => p.startsWith("/gap-analysis") },
];

function SiteHeaderImpl() {
  const pathname = usePathname() ?? "";
  const { isLoggedIn, signOut, userEmail, userFullName } = useSupabaseAuth();
  const displayName = userFullName ?? userEmail ?? "Account";
  const initial = displayName.trim().charAt(0).toUpperCase() || "A";
  const { scrolled } = useScrollDepth(18);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  // Drive the reading-progress line through a CSS variable so scrolling never re-renders the header.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      barRef.current?.style.setProperty("--scroll-p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const el = profileRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) setProfileOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setProfileOpen(false);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header
      className={`pointer-events-none sticky top-0 z-40 h-[70px] transition-[padding] duration-300 ease-out sm:h-[72px] md:h-[76px] ${
        scrolled ? "px-0 pt-0" : "px-3 pt-2.5 sm:px-5 sm:pt-3"
      }`}
    >
      {/*
        Two states of the same bar:
        - at the top: a floating capsule
        - once scrolled: it docks to the viewport edges as a full-width, opaque bar,
          so page content never shows around or above it.
      */}
      <div
        ref={barRef}
        className={`pointer-events-auto relative mx-auto w-full border transition-all duration-300 ease-out ${
          scrolled
            ? "max-w-full rounded-none rounded-b-[26px] border-x-0 border-t-0 border-b-[#343b73] shadow-[0_18px_40px_-18px_rgba(18,22,46,0.7)]"
            : "max-w-7xl rounded-full border-[#2b3262] shadow-[0_16px_36px_-22px_rgba(18,22,46,0.5)]"
        }`}
        style={{
          background:
            "radial-gradient(620px 180px at 8% -50%, rgba(124,108,255,0.30) 0%, transparent 70%), radial-gradient(520px 160px at 96% 150%, rgba(56,189,248,0.16) 0%, transparent 70%), linear-gradient(100deg, #12162e 0%, #1a2048 52%, #151a3b 100%)",
        }}
      >
        {/* Hairline sheen along the top edge (capsule state only) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent transition-opacity duration-300 ${
            scrolled ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Reading-progress line along the docked bottom edge */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-[26px] bottom-0 h-[2px] overflow-hidden rounded-full transition-opacity duration-300 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
        >
          <span
            className="block h-full w-full origin-left"
            style={{
              transform: "scaleX(var(--scroll-p, 0))",
              background: "linear-gradient(90deg, #7c6cff 0%, #38bdf8 100%)",
            }}
          />
        </span>

        <div
          className={`mx-auto flex w-full max-w-7xl items-center justify-between gap-3 pl-4 pr-2.5 transition-[height] duration-300 sm:pl-5 sm:pr-3 ${
            scrolled ? "h-14" : "h-[3.75rem] md:h-16"
          }`}
        >

          {/* Logo sits directly on the midnight-indigo surface — no box around it */}
          <Link href="/" className="relative flex shrink-0 items-center" aria-label="Career Readiness">
            <BrandLogoPlinth size="md" variant="bare" priority />
            <span className="sr-only">Career Readiness</span>
          </Link>

          {/* Center Frosted Navigation Track */}
          <nav
            aria-label="Main navigation"
            className="relative hidden md:flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.07] p-1 text-sm"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-tight transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a2048] lg:text-sm ${
                    active
                      ? "bg-white text-[#181d27] shadow-[0_4px_14px_-4px_rgba(0,0,0,0.4)]"
                      : "text-[#d3d8ee] hover:bg-white/12 hover:text-white"
                  }`}
                >
                  {active && <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} aria-hidden="true" />}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="relative flex items-center gap-2.5 pr-0.5">
            <div className="hidden items-center gap-2.5 md:flex" ref={profileRef}>
              {isLoggedIn ? (
                <>
                  <Link
                    href="/dashboard"
                    className={`hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a2048] lg:inline-flex ${
                      pathname.startsWith("/dashboard")
                        ? "bg-white text-[#181d27] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)]"
                        : "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Dashboard
                  </Link>

                  <div className="relative">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={profileOpen}
                      aria-controls="profile-menu"
                      aria-label={profileOpen ? "Close profile menu" : "Open profile menu"}
                      onClick={() => setProfileOpen((v) => !v)}
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/10 pl-1 pr-2.5 text-white transition-all hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a2048]"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{ background: "linear-gradient(135deg, #7c6cff 0%, #38bdf8 100%)" }}
                      >
                        {initial}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-[#d3d8ee] transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>

                    {profileOpen && (
                      <div
                        id="profile-menu"
                        role="menu"
                        aria-label="User account menu"
                        className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-3xl border border-[#343b73] p-2 shadow-[0_28px_60px_-20px_rgba(18,22,46,0.75)]"
                        style={{ background: "linear-gradient(160deg, #1a2048 0%, #12162e 100%)" }}
                      >
                        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-3 py-3">
                          <span
                            aria-hidden="true"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                            style={{ background: "linear-gradient(135deg, #7c6cff 0%, #38bdf8 100%)" }}
                          >
                            {initial}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#aab2d0]">Signed in as</p>
                            <p className="truncate text-sm font-bold text-white">{displayName}</p>
                          </div>
                        </div>

                        <Link
                          href="/dashboard"
                          role="menuitem"
                          onClick={() => setProfileOpen(false)}
                          className="mt-1.5 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
                        >
                          <LayoutDashboard className="h-4 w-4 text-[#a5b4fc]" aria-hidden="true" />
                          View Dashboard
                        </Link>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setProfileOpen(false);
                            void signOut();
                          }}
                          className="mt-0.5 flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-semibold text-[#ffc9bb] transition-colors hover:bg-[#ff8a70]/15 focus-visible:bg-[#ff8a70]/15 focus-visible:outline-none"
                        >
                          <LogOut className="h-4 w-4" aria-hidden="true" />
                          Logout
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2 text-sm font-bold text-[#181d27] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)] transition-all hover:bg-[#eceffa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a2048]"
                >
                  Login
                </Link>
              )}
            </div>            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}

export const SiteHeader = memo(SiteHeaderImpl);
