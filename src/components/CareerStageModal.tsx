"use client";

import React, { useState } from "react";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import { setCareerStage as setCareerStageRemote } from "@/lib/careerStage";
import { useResumeStore } from "@/store/resumeStore";
import type { CareerStage } from "@/types/careerStage";

export default function CareerStageModal({ onComplete }: { onComplete?: (stage: CareerStage) => void }) {
  const { supabase, isLoggedIn } = useSupabaseAuth();
  const setCareerStageLocal = useResumeStore((s) => s.setCareerStage);
  const [selection, setSelection] = useState<CareerStage | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!selection) return;
    setSaving(true);
    try {
      if (isLoggedIn && supabase) {
        await setCareerStageRemote(supabase, selection);
      }
      setCareerStageLocal(selection);
      onComplete?.(selection);
    } catch {
      // ignore — best-effort
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181d27]/40 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#dedad0] bg-[#faf9f6] text-[#181d27] shadow-[0_24px_60px_-24px_rgba(24,29,39,0.28)]">
        <div className="border-b border-[#e2dfd7] bg-[#eceffa] px-6 py-5">
          <h3 className="font-editorial text-xl font-bold text-[#181d27]">Tell us about your experience</h3>
          <p className="mt-1 text-sm text-[#414b5c]">This helps us personalize your dashboard and recommendations.</p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setSelection("FRESHER")}
              className={`rounded-2xl border p-4 text-left transition ${
                selection === "FRESHER"
                  ? "border-[#1a4f66] bg-[#e9f3f8] shadow-xs"
                  : "border-[#dedad0] bg-white hover:bg-[#f2f0ea]"
              }`}
            >
              <p className="font-semibold text-[#181d27]">Fresher / Student</p>
              <p className="mt-1 text-sm text-[#414b5c]">I&apos;m starting my career and want entry-level guidance.</p>
            </button>

            <button
              type="button"
              onClick={() => setSelection("EXPERIENCED")}
              className={`rounded-2xl border p-4 text-left transition ${
                selection === "EXPERIENCED"
                  ? "border-[#2c3275] bg-[#eceffa] shadow-xs"
                  : "border-[#dedad0] bg-white hover:bg-[#f2f0ea]"
              }`}
            >
              <p className="font-semibold text-[#181d27]">Experienced Professional</p>
              <p className="mt-1 text-sm text-[#414b5c]">I have work experience and want growth and senior role guidance.</p>
            </button>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={!selection || saving}
              className="crp-btn-primary px-5 py-2.5 text-sm"
            >
              {saving ? "Saving…" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
