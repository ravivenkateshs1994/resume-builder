"use client";

import { useRef, useState } from "react";
import { useResumeStore } from "@/store/resumeStore";
import { BadgeError, processBadgeFile } from "@/lib/certBadge";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1969 }, (_, i) => (THIS_YEAR - i).toString());
const FUTURE_YEARS = Array.from({ length: 31 }, (_, i) => (THIS_YEAR + i).toString());

function MonthYearSelect({
  value,
  onChange,
  disabled,
  futureOnly,
  idPrefix,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  futureOnly?: boolean;
  idPrefix?: string;
}) {
  const parts = value?.split(" ") ?? [];
  const month = MONTHS.includes(parts[0]) ? parts[0] : "";
  const year = parts[1] ?? (YEARS.includes(parts[0]) ? parts[0] : "");

  function update(m: string, y: string) {
    if (m && y) onChange(`${m} ${y}`);
    else if (m) onChange(m);
    else if (y) onChange(y);
    else onChange("");
  }

  const selectClass =
    "crp-select flex-1 disabled:bg-[#f2f0ea] disabled:text-[#596377]";

  return (
    <div className="flex flex-col gap-2 md:flex-row">
      <select id={typeof idPrefix === "string" ? `${idPrefix}-month` : undefined} value={month} onChange={(e) => update(e.target.value, year)} disabled={disabled} className={selectClass}>
        <option value="">Month</option>
        {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
      </select>
      <select id={typeof idPrefix === "string" ? `${idPrefix}-year` : undefined} value={(futureOnly ? FUTURE_YEARS : YEARS).includes(year) ? year : ""} onChange={(e) => update(month, e.target.value)} disabled={disabled} className={selectClass}>
        <option value="">Year</option>
        {(futureOnly ? FUTURE_YEARS : YEARS).map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}

function CertificationBadgeField({
  certId,
  badgeUrl,
  onChange,
}: {
  certId: string;
  badgeUrl?: string;
  onChange: (next: string | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File) {
    setError("");
    setBusy(true);
    try {
      onChange(await processBadgeFile(file));
    } catch (err) {
      setError(err instanceof BadgeError ? err.message : "We could not read that image. Try another file.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <label htmlFor={`cert-badge-${certId}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">
        Badge <span className="font-normal normal-case text-[#596377]">(optional)</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#dedad0] bg-white">
          {badgeUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- small data-URL preview
            <img src={badgeUrl} alt="Certification badge preview" className="h-12 w-12 object-contain" />
          ) : (
            <span aria-hidden="true" className="text-lg text-[#cbc7bc]">★</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="min-h-[44px] rounded-xl border border-[#cbc7bc] bg-white px-4 text-xs font-semibold text-[#181d27] transition-colors hover:border-[#181d27] disabled:opacity-60 md:min-h-0 md:py-2"
        >
          {badgeUrl ? "Replace badge" : "Upload badge"}
        </button>
        {badgeUrl && (
          <button
            type="button"
            onClick={() => {
              setError("");
              onChange(undefined);
            }}
            className="min-h-[44px] px-2 text-xs font-semibold text-[#9a2c1d] hover:underline md:min-h-0 md:px-0"
          >
            Remove badge
          </button>
        )}
        <input
          id={`cert-badge-${certId}`}
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-[#596377]">PNG, JPG, WebP or SVG up to 2 MB. It appears beside the certification name on your resume.</p>
      {error && <p role="alert" className="mt-1.5 text-xs text-[#b42318]">{error}</p>}
    </div>
  );
}

export default function EducationStep() {
  const {
    resumeData,
    addEducation,
    updateEducation,
    removeEducation,
    addCertification,
    updateCertification,
    removeCertification,
    nextStep,
    prevStep,
  } = useResumeStore();

  return (
    <div className="space-y-6">
      <div className="border-b border-[#e2dfd7] pb-4">
        <h2 className="font-editorial mb-1 text-[24px] font-bold text-[#181d27] md:text-[30px]">Education & Certifications</h2>
        <p className="mb-0 break-words text-sm text-[#414b5c] md:text-base">Add your academic background and credentials.</p>
      </div>

      <div className="space-y-4">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-[#596377]">Education</h3>
        {resumeData.education.map((e, idx) => {
          const isCurrent = e.endDate === "Present";
          return (
            <div key={e.id} className="max-w-full overflow-hidden rounded-2xl border border-[#dedad0] bg-[#faf9f6]">
              <div className="flex items-center justify-between gap-2 border-b border-[#dedad0] bg-[#e9f3f8] px-4 py-3">
                <span className="text-xs font-bold uppercase tracking-wide text-[#1a4f66]">Education {idx + 1}</span>
                <button type="button" onClick={() => removeEducation(e.id)} className="min-h-[44px] px-2 text-xs font-semibold text-[#9a2c1d] hover:underline md:min-h-0 md:px-0">Remove</button>
              </div>
              <div className="space-y-4 p-4 md:p-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor={`institution-${e.id}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Institution <span className="text-[#b42318]">*</span></label>
                    <input id={`institution-${e.id}`} value={e.institution} onChange={(v) => updateEducation(e.id, { institution: v.target.value })} placeholder="e.g. New York University" className="crp-input" />
                  </div>
                  <div>
                    <label htmlFor={`degree-${e.id}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Degree</label>
                    <input id={`degree-${e.id}`} value={e.degree} onChange={(v) => updateEducation(e.id, { degree: v.target.value })} placeholder="e.g. Bachelor of Science" className="crp-input" />
                  </div>
                  <div>
                    <label htmlFor={`field-${e.id}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Field of Study</label>
                    <input id={`field-${e.id}`} value={e.field} onChange={(v) => updateEducation(e.id, { field: v.target.value })} placeholder="e.g. Computer Science" className="crp-input" />
                  </div>
                  <div>
                    <label htmlFor={`gpa-${e.id}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">GPA <span className="font-normal normal-case text-[#596377]">(optional)</span></label>
                    <input id={`gpa-${e.id}`} value={e.gpa || ""} onChange={(v) => updateEducation(e.id, { gpa: v.target.value })} placeholder="e.g. 3.8" className="crp-input" />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor={`edu-${e.id}-start-month`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Start Date</label>
                    <MonthYearSelect idPrefix={`edu-${e.id}-start`} value={e.startDate} onChange={(v) => updateEducation(e.id, { startDate: v })} />
                  </div>
                  <div>
                    <label htmlFor={`edu-${e.id}-end-month`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">End Date</label>
                    <MonthYearSelect idPrefix={`edu-${e.id}-end`} value={isCurrent ? "" : e.endDate} onChange={(v) => updateEducation(e.id, { endDate: v })} disabled={isCurrent} />
                    <label className="mt-2 inline-flex cursor-pointer select-none items-center gap-2">
                      <input type="checkbox" checked={isCurrent} onChange={(ev) => updateEducation(e.id, { endDate: ev.target.checked ? "Present" : "" })} className="rounded border-[#cbc7bc] bg-white text-[#3e3bb8] focus:ring-[#3e3bb8]" />
                      <span className="text-xs text-[#414b5c]">Currently studying here</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label htmlFor={`honors-${e.id}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Honors / Awards <span className="font-normal normal-case text-[#596377]">(optional)</span></label>
                  <input id={`honors-${e.id}`} value={e.honors || ""} onChange={(v) => updateEducation(e.id, { honors: v.target.value })} placeholder="e.g. Magna Cum Laude, Dean's List" className="crp-input" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" onClick={addEducation} className="mt-3 min-h-[44px] w-full rounded-xl border border-dashed border-[#cbc7bc] bg-[#f2f0ea] py-3 text-sm font-semibold text-[#181d27] transition-colors hover:border-[#3e3bb8] hover:bg-[#e9f3f8]">
        + Add Education
      </button>

      <div className="space-y-3">
        <h3 className="mb-3 mt-8 text-sm font-bold uppercase tracking-[0.12em] text-[#596377]">Certifications</h3>
        {resumeData.certifications.map((c, idx) => (
          <div key={c.id} className="max-w-full overflow-hidden rounded-2xl border border-[#dedad0] bg-[#faf9f6]">
            <div className="flex items-center justify-between gap-2 border-b border-[#dedad0] bg-[#e8f3ee] px-4 py-3">
              <span className="text-xs font-bold uppercase tracking-wide text-[#1b543f]">Certification {idx + 1}</span>
              <button type="button" onClick={() => removeCertification(c.id)} className="min-h-[44px] px-2 text-xs font-semibold text-[#9a2c1d] hover:underline md:min-h-0 md:px-0">Remove</button>
            </div>
            <div className="space-y-4 p-4 md:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor={`cert-name-${c.id}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Certification Name</label>
                  <input id={`cert-name-${c.id}`} value={c.name} onChange={(v) => updateCertification(c.id, { name: v.target.value })} placeholder="e.g. AWS Solutions Architect" className="crp-input" />
                </div>
                <div>
                  <label htmlFor={`cert-issuer-${c.id}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Issuing Organization</label>
                  <input id={`cert-issuer-${c.id}`} value={c.issuer} onChange={(v) => updateCertification(c.id, { issuer: v.target.value })} placeholder="e.g. Amazon" className="crp-input" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor={`cert-cred-${c.id}`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Credential ID</label>
                  <input id={`cert-cred-${c.id}`} value={c.credentialId ?? ""} onChange={(v) => updateCertification(c.id, { credentialId: v.target.value })} placeholder="e.g. ABC-123456" className="crp-input" />
                </div>
                <div>
                  <label htmlFor={`cert-issue-${c.id}-month`} className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Issue Date</label>
                  <MonthYearSelect idPrefix={`cert-issue-${c.id}`} value={c.validFrom ?? c.date} onChange={(v) => updateCertification(c.id, { validFrom: v, date: v })} />
                </div>
              </div>
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
                <div className="flex-1">
                  <label htmlFor={`cert-expiry-${c.id}-month`} className={`mb-1.5 block break-words text-xs font-bold uppercase tracking-wide ${c.neverExpires ? "text-[#596377]" : "text-[#414b5c]"}`}>Expiry Date</label>
                  <MonthYearSelect idPrefix={`cert-expiry-${c.id}`} value={c.neverExpires ? "" : (c.validTo ?? "")} onChange={(v) => updateCertification(c.id, { validTo: v })} disabled={!!c.neverExpires} futureOnly />
                </div>
                <div className="w-full pb-0 md:w-auto md:flex-shrink-0 md:pb-2">
                  <label className="flex cursor-pointer select-none items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={c.neverExpires}
                      onClick={() => updateCertification(c.id, { neverExpires: !c.neverExpires, validTo: !c.neverExpires ? "" : c.validTo })}
                      className={`relative h-5 w-9 rounded-full transition-colors focus:outline-none focus:ring-2 ${c.neverExpires ? "bg-[#1b6349]" : "bg-[#cbc7bc]"}`}
                    >
                      <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${c.neverExpires ? "translate-x-4" : "translate-x-0"}`} />
                    </button>
                    <span className="break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">Never Expires</span>
                  </label>
                </div>
              </div>
              <CertificationBadgeField
                certId={c.id}
                badgeUrl={c.badgeUrl}
                onChange={(next) => updateCertification(c.id, { badgeUrl: next })}
              />
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={addCertification} className="mt-3 min-h-[44px] w-full rounded-xl border border-dashed border-[#cbc7bc] bg-[#f2f0ea] py-3 text-sm font-semibold text-[#181d27] transition-colors hover:border-[#1b6349] hover:bg-[#e8f3ee]">
        + Add Certification
      </button>

      <div className="crp-step-actions mt-8 flex flex-col gap-3 md:flex-row md:justify-between">
        <button type="button" onClick={prevStep} className="crp-btn crp-btn-secondary min-h-[44px] w-full md:w-auto">
          Back
        </button>
        <button type="button" onClick={nextStep} className="crp-btn crp-btn-primary min-h-[44px] w-full md:w-auto">
          Next: Skills
        </button>
      </div>
    </div>
  );
}

