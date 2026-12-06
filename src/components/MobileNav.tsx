"use client";

import { useState, useEffect, useRef } from "react";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { BrandLogoPlinth } from "@/components/ui/EditorialPrimitives";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Resume Builder", href: "/create" },
  { label: "Jobs", href: "/jobs" },
  { label: "Gap Analysis", href: "/gap-analysis" },
];

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { isLoggedIn, userEmail, userFullName, signOut } = useSupabaseAuth();
  const pathname = usePathname() ?? "";
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;

    if (!lastFocusedRef.current) {
      lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    const node = overlayRef.current;
    if (node) {
      const focusable = Array.from(
        node.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
      if (focusable.length) focusable[0].focus();
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key === "Tab") {
        const node = overlayRef.current;
        if (!node) return;
        const focusable = Array.from(
          node.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter(Boolean);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const closeMenu = () => {
    setOpen(false);
    requestAnimationFrame(() => {
      lastFocusedRef.current?.focus();
      if (menuButtonRef.current) menuButtonRef.current.focus();
    });
  };

  const overlay = (
    <div
      ref={overlayRef}
      id="mobile-navigation-panel"
      style={{ backgroundColor: "#faf9f6", position: "fixed", inset: 0, zIndex: 99999 }}
      className={`flex flex-col md:hidden transition-all duration-300 ease-out motion-reduce:transition-none ${
        open ? "translate-y-0 opacity-100 pointer-events-auto" : "-translate-y-3 opacity-0 pointer-events-none"
      }`}
      aria-hidden={!open}
      role="dialog"
      aria-modal={open}
      aria-label="Site navigation"
    >
      {/* Top bar */}
      <div
        className="flex h-16 shrink-0 items-center justify-between border-b border-[#2b3262] px-4"
        style={{ background: "linear-gradient(100deg, #12162e 0%, #1a2048 52%, #151a3b 100%)" }}
      >
        <BrandLogoPlinth size="sm" variant="bare" priority />
        <button
          ref={(el) => el?.focus()}
          type="button"
          aria-label="Close menu"
          onClick={closeMenu}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc]"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* Editorial Ledger Nav Links */}
      <nav className="flex-1 overflow-y-auto px-6 pt-8">
        <div className="divide-y divide-[#e2dfd7] border-y border-[#e2dfd7]">
          {NAV_LINKS.map((link, index) => {
            const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={`flex items-center justify-between px-3 py-4 text-lg font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3e3bb8] ${
                  active ? "bg-[#eceffa] text-[#2c3275]" : "text-[#181d27] hover:bg-[#f2f0ea]"
                }`}
              >
                <span>{link.label}</span>
                <span className="text-xs font-bold tracking-[0.14em] text-[#596377]">0{index + 1}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 px-6 pb-8">
        {isLoggedIn ? (
          <div className="rounded-2xl border border-[#cfd7f0] bg-[#eceffa] p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#596377]">Signed in as</div>
            <div className="mb-3 mt-1 truncate text-sm font-bold text-[#181d27]">
              {userFullName ?? userEmail ?? "Account"}
            </div>
            <Link
              href="/dashboard"
              onClick={closeMenu}
              className="block w-full rounded-xl bg-[#181d27] px-4 py-3 text-center text-sm font-semibold text-white"
            >
              My Dashboard
            </Link>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                void signOut();
              }}
              className="mt-2 block w-full rounded-xl border border-[#cbc7bc] bg-white px-4 py-2.5 text-center text-sm font-medium text-[#181d27]"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="pt-2">
            <Link
              href="/login"
              onClick={closeMenu}
              className="block w-full rounded-full bg-[#181d27] px-4 py-3.5 text-center text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(18,22,46,0.6)]"
            >
              Login
            </Link>
          </div>
        )}

        <p className="mt-4 text-center text-xs font-medium text-[#596377]">Career Readiness Platform</p>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={menuButtonRef}
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-navigation-panel"
        onClick={() => {
          if (open) {
            closeMenu();
            return;
          }
          lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          setOpen(true);
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a2048]"
        style={{ zIndex: 100000 }}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {mounted && createPortal(overlay, document.body)}
    </>
  );
}
