"use client";

import { useResumeStore } from "@/store/resumeStore";
import Link from "next/link";
import AccentColorPicker from "@/components/AccentColorPicker";
import ResumeRenderer from "@/components/templates/ResumeRenderer";
import { TEMPLATE_CATALOG, getTemplateById } from "@/lib/templateCatalog";
import { useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type LegacyNavigator = Navigator & {
  msSaveOrOpenBlob?: (blob: Blob, defaultName?: string) => boolean;
};

function isIOSLikeBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isSafariBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /Safari/i.test(ua) && !/Chrome|CriOS|Android|Edg|Firefox|FxiOS/i.test(ua);
}

async function downloadBlobAcrossBrowsers(blob: Blob, fileName: string, mimeType: string): Promise<void> {
  const legacyNavigator = navigator as LegacyNavigator;

  if (legacyNavigator.msSaveOrOpenBlob) {
    legacyNavigator.msSaveOrOpenBlob(blob, fileName);
    return;
  }

  const iOS = isIOSLikeBrowser();
  const safari = isSafariBrowser();

  // iOS Safari handles Files share/save more reliably than a[download].
  if (iOS && navigator.canShare && navigator.share) {
    try {
      const file = new File([blob], fileName, { type: mimeType });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: fileName });
        return;
      }
    } catch {
      // If sharing is cancelled/unavailable, continue with URL fallback below.
    }
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.rel = "noopener noreferrer";

  if (!iOS && !safari) {
    anchor.download = fileName;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
    return;
  }

  // Safari fallback: open in a new tab so users can use native Save/Share actions.
  const popup = window.open(url, "_blank", "noopener,noreferrer");
  if (!popup) {
    window.location.href = url;
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export default function PreviewStep() {
  const {
    resumeData,
    selectedTemplate,
    setSelectedTemplate,
    templateAccentColor,
    prevStep,
  } = useResumeStore();

  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [docxError, setDocxError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [cloudSaving, setCloudSaving] = useState(false);
  const [cloudSaveMessage, setCloudSaveMessage] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  async function saveResumeToCloud() {
    setCloudSaveMessage(null);
    setCloudSaving(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setCloudSaveMessage("Please log in from Analysis workspace first, then save again.");
        return;
      }

      const response = await fetch("/api/cloud/resumes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        // Attach template metadata so cloud copies include the chosen template name and accent color
        body: JSON.stringify({
            title: resumeData.personalInfo.fullName || resumeData.personalInfo.jobTitle || "Resume Draft",
            resumeData: {
              ...resumeData,
              template: {
                id: selectedTemplate,
                name: getTemplateById(selectedTemplate)?.name || selectedTemplate,
                accentColor: templateAccentColor,
              },
            },
          }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Failed to save resume.");

      setCloudSaveMessage("Resume saved to cloud.");
    } catch (error) {
      setCloudSaveMessage(error instanceof Error ? error.message : "Failed to save resume.");
    } finally {
      setCloudSaving(false);
    }
  }

  async function exportDocx() {
    setExportingDocx(true);
    try {
      const res = await fetch("/api/export/docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeData, selectedTemplate, templateAccentColor }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || "DOCX export failed");
      }

      const blob = await res.blob();
      await downloadBlobAcrossBrowsers(
        blob,
        `${resumeData.personalInfo.fullName.replace(/\s+/g, "_")}_Resume.docx`,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
    } catch (error) {
      console.error("DOCX export error:", error);
      setDocxError(error instanceof Error ? error.message : "DOCX export failed. Please try again.");
    } finally {
      setExportingDocx(false);
    }
  }

  async function exportPdf() {
    setExportingPdf(true);
    try {
      const res = await fetch("/api/export/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeData, selectedTemplate, templateAccentColor }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || "PDF export failed");
      }

      const blob = await res.blob();
      await downloadBlobAcrossBrowsers(
        blob,
        `${resumeData.personalInfo.fullName.replace(/\s+/g, "_")}_Resume.pdf`,
        "application/pdf"
      );
    } catch (error) {
      console.error("PDF export error:", error);
      setPdfError(error instanceof Error ? error.message : "PDF export failed. Please try again.");
    } finally {
      setExportingPdf(false);
    }
  }

  return (
    <div className="flex min-h-0 max-w-full flex-col gap-6 overflow-x-hidden">
      <div className="border-b border-[#e2dfd7] pb-4">
        <h2 className="font-editorial mb-1 text-[24px] font-bold text-[#181d27] md:text-[30px]">Preview & Export</h2>
        <p className="mb-0 break-words text-sm text-[#414b5c] md:text-base">
          Choose your template and accent color, then export your resume.
        </p>
      </div>

      {/* Template + Color selection */}
      <div className="rounded-2xl border border-[#dedad0] bg-[#faf9f6] p-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#596377]">Template</p>
        <div className="flex flex-wrap gap-2">
          {TEMPLATE_CATALOG.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTemplate(t.id)}
              className={[
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                selectedTemplate === t.id
                  ? "border-[#181d27] bg-[#181d27] text-white shadow-xs"
                  : "border-[#dedad0] bg-white text-[#414b5c] hover:border-[#181d27] hover:text-[#181d27]",
              ].join(" ")}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="mt-5 border-t border-[#e2dfd7] pt-4">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#596377]">Accent Color</p>
          <AccentColorPicker templateId={selectedTemplate} />
        </div>
      </div>

      {/* Resume Preview */}
      <div className="max-w-full overflow-hidden rounded-2xl border border-[#dedad0] bg-[#f2f0ea] shadow-xs">
        <div className="flex items-center justify-between border-b border-[#dedad0] bg-[#eceffa] px-4 py-2.5 text-xs font-semibold text-[#2c3275]">
          <span>Resume Preview</span>
          <span className="capitalize text-[#414b5c]">{selectedTemplate} template</span>
        </div>
        <div
          ref={previewRef}
          className="crp-keep-light max-h-[700px] overflow-y-auto overflow-x-hidden bg-white"
          style={{ zoom: 0.75 }}
        >
          <ResumeRenderer data={resumeData} templateId={selectedTemplate} accentColor={templateAccentColor} />
        </div>
      </div>

      {/* Gap Analyzer CTA */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#c4dce9] bg-[#e9f3f8] p-5 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-bold text-[#181d27]">Analyze skill gaps for a specific role</p>
          <p className="mt-0.5 text-xs text-[#414b5c]">
            Compare your resume against any job description and get personalized learning resources.
          </p>
        </div>
        <Link
          href="/gap-analysis/analysis"
          className="crp-btn-primary min-h-[44px] w-full px-5 py-2.5 text-center text-sm md:w-auto"
        >
          Open Gap Analyzer
        </Link>
      </div>

      {/* Export Buttons */}
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
        <button
          type="button"
          onClick={exportPdf}
          disabled={exportingPdf}
          className="crp-btn-primary flex min-h-[44px] w-full items-center justify-center gap-2 px-5 py-2.5 text-sm disabled:opacity-50 md:w-auto"
        >
          {exportingPdf ? "Preparing PDF..." : "Download PDF"}
        </button>
        <button
          type="button"
          onClick={exportDocx}
          disabled={exportingDocx}
          className="crp-btn-secondary flex min-h-[44px] w-full items-center justify-center gap-2 px-5 py-2.5 text-sm disabled:opacity-50 md:w-auto"
        >
          {exportingDocx ? "Preparing DOCX..." : "Download DOCX"}
        </button>
        <button
          type="button"
          onClick={saveResumeToCloud}
          disabled={cloudSaving}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#cfd7f0] bg-[#eceffa] px-5 py-2.5 text-sm font-semibold text-[#2c3275] transition-colors hover:bg-[#dfe5f7] disabled:opacity-50 md:w-auto"
        >
          {cloudSaving ? "Saving..." : "Save Resume to Cloud"}
        </button>
      </div>

      {/* Save / export status messages — announced by screen readers */}
      <div aria-live="polite" aria-atomic="true" className="mt-2 space-y-1">
        {cloudSaveMessage && (
          <p role="status" className="text-xs text-[#414b5c]">{cloudSaveMessage}</p>
        )}
        {docxError && (
          <p role="alert" className="text-xs text-[#b42318]">{docxError}</p>
        )}
        {pdfError && (
          <p role="alert" className="text-xs text-[#b42318]">{pdfError}</p>
        )}
      </div>

      <div className="crp-step-actions mt-2 flex justify-start border-t border-[#e2dfd7] pt-4">
        <button
          type="button"
          onClick={prevStep}
          className="crp-btn-secondary min-h-[44px] w-full px-5 py-2.5 text-sm md:w-auto"
        >
          Back
        </button>
      </div>
    </div>
  );
}

