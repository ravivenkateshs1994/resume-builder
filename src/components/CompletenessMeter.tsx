"use client";

type Check = { label: string; done: boolean };

/**
 * Resume completeness: a filling bar plus the first sections still missing.
 * Purely derived from the checks it is given, so it never disagrees with the quality pills.
 */
export function CompletenessMeter({ checks }: { checks: Check[] }) {
  const total = checks.length || 1;
  const done = checks.filter((c) => c.done).length;
  const percent = Math.round((done / total) * 100);
  const missing = checks.filter((c) => !c.done).map((c) => c.label);
  const complete = missing.length === 0;

  return (
    <div className="mt-3 rounded-2xl border border-[#cfd7f0] bg-white p-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#596377]">Resume completeness</p>
        <p className="text-sm font-bold tabular-nums text-[#181d27]">{percent}%</p>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-[#dde2f6]"
        role="progressbar"
        aria-label="Resume completeness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className="crp-bar-fill h-full rounded-full"
          style={{ width: `${percent}%`, backgroundColor: complete ? "#1b6349" : "#3e3bb8" }}
        />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[#414b5c]">
        {complete ? (
          "Every core section is filled in."
        ) : (
          <>
            <span className="font-semibold text-[#181d27]">Still needed: </span>
            {missing.slice(0, 3).join(", ")}
            {missing.length > 3 ? ` +${missing.length - 3} more` : ""}
          </>
        )}
      </p>
    </div>
  );
}
