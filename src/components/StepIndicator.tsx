"use client";

import { useResumeStore } from "@/store/resumeStore";
import type { FormStep } from "@/types/resume";

const STEPS: { id: FormStep; label: string }[] = [
  { id: "personal", label: "Personal Info" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "preview", label: "Preview" },
];

export default function StepIndicator({ variant = "horizontal" }: { variant?: "horizontal" | "vertical" }) {
  const currentStep = useResumeStore((s) => s.currentStep);
  const goToStep = useResumeStore((s) => s.goToStep);
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  if (variant === "vertical") {
    return (
      <nav className="flex flex-col gap-1" aria-label="Resume steps">
        {STEPS.map((step, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          return (
            <div key={step.id} className="flex flex-col">
              <button
                type="button"
                onClick={() => goToStep(step.id)}
                aria-current={active ? "step" : undefined}
                aria-label={`Go to step ${i + 1}: ${step.label}`}
                className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                  active
                    ? "border-[#cfd7f0] bg-[#eceffa] text-[#181d27]"
                    : done
                    ? "border-transparent bg-[#e8f3ee]/65 text-[#1b543f] hover:bg-[#e8f3ee]"
                    : "border-transparent text-[#596377] hover:bg-[#f2f0ea] hover:text-[#181d27]"
                }`}
              >
                <div
                  className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                    done
                      ? "border-[#1b6349] bg-[#1b6349] text-white"
                      : active
                      ? "border-[#2c3275] bg-[#181d27] text-white"
                      : "border-[#cbc7bc] bg-white text-[#596377]"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </div>
                <span className="text-xs font-semibold leading-tight">{step.label}</span>
              </button>
              {i < STEPS.length - 1 && (
                <div
                  className={`ml-[23px] h-3 w-px ${
                    i < currentIndex ? "bg-[#1b6349]" : "bg-[#dedad0]"
                  }`}
                />
              )}
            </div>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="mb-4 w-full max-w-full overflow-x-hidden">
      <div className="relative grid grid-cols-5 gap-2">
        <div className="absolute left-0 right-0 top-4 z-0 h-px bg-[#dedad0]" />
        <div
          className="absolute left-0 top-4 z-0 h-0.5 bg-[#181d27] transition-all duration-500"
          style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => goToStep(step.id)}
              className="group z-10 flex min-w-0 flex-col items-center"
              aria-current={active ? "step" : undefined}
              aria-label={`Go to step ${i + 1}: ${step.label}`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-all duration-200 ${
                  done
                    ? "border-[#1b6349] bg-[#1b6349] text-white"
                    : active
                    ? "border-[#181d27] bg-[#eceffa] text-[#181d27]"
                    : "border-[#cbc7bc] bg-white text-[#596377] group-hover:border-[#181d27] group-hover:text-[#181d27]"
                }`}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                className={`mt-1.5 break-words text-center text-[10px] font-semibold leading-tight sm:text-xs ${
                  active
                    ? "text-[#181d27]"
                    : done
                    ? "text-[#1b543f]"
                    : "text-[#596377] group-hover:text-[#181d27]"
                }`}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
