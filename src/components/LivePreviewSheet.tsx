"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Eye, X } from "lucide-react";
import { getLastDraftWriteAt, useResumeStore } from "@/store/resumeStore";

import { FitResumePage } from "@/components/FitResumePage";

function formatAgo(ms: number): string {
  const s = Math.floor(ms / 1000);
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

/**
 * Honest draft indicator. The draft autosaves to this browser's localStorage (not to an
 * account), so it only says "Saved on this device" when a write actually succeeded.
 */
export function DraftStatus() {
  const resumeData = useResumeStore((s) => s.resumeData);
  const firstRun = useRef(true);
  const [editedAt, setEditedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const t = Date.now();
    setEditedAt(t);
    setNow(t);
  }, [resumeData]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const edited = editedAt !== null;
  const lastWrite = getLastDraftWriteAt();
  const saved = edited && lastWrite !== null && lastWrite >= (editedAt as number) - 2000;
  return (
    <p
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 rounded-full border border-[#cfd7f0] bg-white px-3 py-1 text-[11px] font-bold text-[#2c3275]"
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${edited ? "bg-[#1b6349]" : "bg-[#9aa3b5]"}`}
      />
      {edited
        ? saved
          ? `Saved on this device · ${formatAgo(now - (editedAt as number))}`
          : `Draft edited ${formatAgo(now - (editedAt as number))}`
        : "Draft ready to edit"}
    </p>
  );
}

/**
 * Floating "Preview" trigger + bottom sheet that shows the resume as it currently
 * looks. Read-only: it only reads from the store and never changes resume logic.
 */
export function LivePreviewSheet() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const { resumeData, selectedTemplate, templateAccentColor } = useResumeStore();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const trigger = triggerRef.current;
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  const sheet = (
    <div
      className={`fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6 ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close preview"
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-[#12162e]/55 backdrop-blur-[2px] transition-opacity duration-300 motion-reduce:transition-none ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Resume preview"
        className={`relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[32px] border border-[#d6d1c4] bg-[#faf9f6] shadow-[0_-24px_60px_-20px_rgba(18,22,46,0.5)] transition-all duration-300 ease-out motion-reduce:transition-none sm:max-h-[calc(100dvh-3rem)] sm:rounded-[28px] ${
          open ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#e2dfd7] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="h-1 w-8 rounded-full bg-[#cbc7bc]" aria-hidden="true" />
            <p className="text-sm font-bold text-[#181d27]">Resume preview</p>
            <span className="rounded-full border border-[#cfd7f0] bg-[#eceffa] px-2.5 py-0.5 text-[11px] font-bold capitalize text-[#2c3275]">
              {selectedTemplate}
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close preview"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dedad0] bg-white text-[#181d27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3e3bb8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#eae7df] px-3 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-6">
          {open ? (
            <FitResumePage data={resumeData} templateId={selectedTemplate} accentColor={templateAccentColor} />
          ) : null}
          <p className="mt-4 text-center text-[11px] font-medium text-[#596377]">End of preview</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="fixed bottom-24 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-[#2b3262] px-5 text-sm font-semibold text-white shadow-[0_16px_34px_-14px_rgba(18,22,46,0.7)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5b4fc] focus-visible:ring-offset-2 md:bottom-6 md:right-6"
        style={{ background: "linear-gradient(100deg, #12162e 0%, #1a2048 100%)" }}
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
        Preview
      </button>
      {mounted && createPortal(sheet, document.body)}
    </>
  );
}
