"use client";

import HeadshotAvatar from "@/components/HeadshotAvatar";
import { useResumeStore } from "@/store/resumeStore";
import { useState, useEffect, useRef } from "react";
import { AlertCircle } from "lucide-react";

export default function PersonalInfoStep() {
  const { resumeData, setPersonalInfo, nextStep } = useResumeStore();
  const [form, setForm] = useState(resumeData.personalInfo);
  const headshotInputRef = useRef<HTMLInputElement>(null);

  // Sync local form state whenever the store's personalInfo changes (e.g. after upload)
  useEffect(() => {
    setForm(resumeData.personalInfo);
  }, [resumeData.personalInfo]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [headshotError, setHeadshotError] = useState("");

  function readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Failed to read image."));
        }
      };
      reader.onerror = () => reject(new Error("Failed to read image."));
      reader.readAsDataURL(file);
    });
  }

  async function handleHeadshotUpload(file: File) {
    setHeadshotError("");

    if (!file.type.startsWith("image/")) {
      setHeadshotError("Please upload a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setHeadshotError("Please use an image smaller than 2 MB.");
      return;
    }

    try {
      const headshotUrl = await readFileAsDataUrl(file);
      const nextForm = { ...form, headshotUrl };
      setForm(nextForm);
      setPersonalInfo(nextForm);
    } catch {
      setHeadshotError("We could not read that image. Try another file.");
    } finally {
      if (headshotInputRef.current) {
        headshotInputRef.current.value = "";
      }
    }
  }

  function removeHeadshot() {
    const nextForm = { ...form, headshotUrl: undefined };
    setForm(nextForm);
    setPersonalInfo(nextForm);
    setHeadshotError("");
    if (headshotInputRef.current) {
      headshotInputRef.current.value = "";
    }
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email";
    if (!form.phone.trim()) e.phone = "Phone is required";
    if (!form.location.trim()) e.location = "Location is required";
    return e;
  }

  function handleNext() {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setPersonalInfo(form);
    nextStep();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#e2dfd7] pb-4">
        <h2 className="font-editorial mb-1 text-[24px] font-bold text-[#181d27] md:text-[30px]">Personal Details</h2>
        <p className="mb-0 break-words text-sm text-[#414b5c] md:text-base">Start with your basic contact information.</p>
      </div>

      {/* Avatar preview */}
      <div className="mb-6 max-w-full overflow-x-hidden rounded-2xl border border-[#cfd7f0] bg-[#eceffa]/65 p-4 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <HeadshotAvatar
              headshotUrl={form.headshotUrl}
              alt={`${form.fullName || "Candidate"} headshot`}
              className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#cfd7f0] bg-white sm:h-28 sm:w-28"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#181d27] md:text-base">{form.fullName || "Your Name"}</p>
              <p className="mt-0.5 truncate text-xs text-[#414b5c] md:text-sm">{form.jobTitle || "Job Title"}</p>
              <p className="mt-2 break-words text-[11px] text-[#596377] md:text-xs">Recommended: square image, 512 x 512 px or larger.</p>
            </div>
          </div>

          <div className="flex w-full flex-col items-stretch gap-2 md:w-auto md:flex-row md:flex-wrap md:items-center">
            <button
              type="button"
              onClick={() => headshotInputRef.current?.click()}
              className="crp-btn-secondary min-h-[44px] w-full px-3.5 py-2 text-xs md:w-auto"
            >
              {form.headshotUrl ? "Replace headshot" : "Add headshot"}
            </button>
            {form.headshotUrl && (
              <button
                type="button"
                onClick={removeHeadshot}
                className="crp-btn-danger min-h-[44px] w-full rounded-xl px-3.5 py-2 text-xs font-semibold md:w-auto"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {headshotError && <p className="mt-3 text-xs text-[#b42318]">{headshotError}</p>}
      </div>

      <input
        ref={headshotInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleHeadshotUpload(file);
          }
          e.target.value = "";
        }}
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">
            Full Name <span className="text-[#b42318]">*</span>
          </label>
          <input
            id="fullName"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="e.g. Jane Smith"
            aria-invalid={Boolean(errors.fullName)}
            className="crp-input"
          />
          {errors.fullName && (<p className="crp-error-text" role="alert"><AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />{errors.fullName}</p>)}
        </div>

        <div>
          <label htmlFor="jobTitle" className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">
            Job Title
          </label>
          <input
            id="jobTitle"
            value={form.jobTitle || ""}
            onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
            placeholder="e.g. Senior Software Engineer"
            className="crp-input"
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">
            Email <span className="text-[#b42318]">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="jane@example.com"
            aria-invalid={Boolean(errors.email)}
            className="crp-input"
          />
          {errors.email && (<p className="crp-error-text" role="alert"><AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />{errors.email}</p>)}
        </div>

        <div>
          <label htmlFor="phone" className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">
            Phone <span className="text-[#b42318]">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+1 (555) 000-0000"
            aria-invalid={Boolean(errors.phone)}
            className="crp-input"
          />
          {errors.phone && (<p className="crp-error-text" role="alert"><AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />{errors.phone}</p>)}
        </div>

        <div>
          <label htmlFor="location" className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">
            City / Location <span className="text-[#b42318]">*</span>
          </label>
          <input
            id="location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="e.g. New York, NY"
            aria-invalid={Boolean(errors.location)}
            className="crp-input"
          />
          {errors.location && (<p className="crp-error-text" role="alert"><AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />{errors.location}</p>)}
        </div>

        <div>
          <label htmlFor="linkedin" className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">
            LinkedIn
          </label>
          <input
            id="linkedin"
            value={form.linkedin || ""}
            onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
            placeholder="linkedin.com/in/janesmith"
            className="crp-input"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="website" className="mb-1.5 block break-words text-xs font-bold uppercase tracking-wide text-[#414b5c]">
            Website / Portfolio
          </label>
          <input
            id="website"
            value={form.website || ""}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            placeholder="e.g. janesmith.dev"
            className="crp-input"
          />
        </div>
      </div>

      <div className="crp-step-actions mt-8 flex justify-end border-t border-[#e2dfd7] pt-5">
        <button
          type="button"
          onClick={handleNext}
          className="crp-btn-primary min-h-[44px] w-full px-6 py-2.5 text-sm md:w-auto"
        >
          Next: Experience
        </button>
      </div>
    </div>
  );
}

