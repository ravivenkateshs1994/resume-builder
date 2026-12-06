import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const lastUpdated = "May 28, 2026";

type Section = {
  title: string;
  items: string[];
};

const sections: Section[] = [
  {
    title: "Information we collect",
    items: [
      "Information you provide when you create an account or sign in (for example, your email and profile metadata).",
      "Resume content and files you upload or save to your account (PDF, DOCX, and parsed resume data).",
      "Job descriptions, target role text, and any content you submit to the AI-powered tools for analysis or tailoring.",
      "Basic device, usage, and error data (browser type, page views, performance traces) to help maintain and improve the service.",
    ],
  },
  {
    title: "How we use information",
    items: [
      "To provide resume building, parsing, gap analysis, and export features you request.",
      "To persist your saved resumes and analyses when you opt to save them to your account.",
      "To run server-side AI processing and file extraction where required to produce results.",
      "To detect and prevent abuse, fix bugs, and improve the product experience.",
    ],
  },
  {
    title: "How processing works",
    items: [
      "When you use AI features, the relevant text is sent to the server and may be forwarded to third-party AI providers (configured by the operator) so the model can generate responses.",
      "Uploaded files are processed server-side to extract text and structure used by parsing and analysis routines.",
      "If you save data while signed in, that data is stored in our Supabase database and associated with your user account; if you use the app without signing in, drafts may be kept locally in your browser until you choose to save or upload them.",
    ],
  },
  {
    title: "Storage and retention",
    items: [
      "Saved resumes and analysis results for signed-in users are stored in our Supabase database and retained until you delete them or otherwise request removal.",
      "Local drafts stored in your browser persist until you clear site storage or they expire according to your browser settings.",
      "Authentication sessions are managed by Supabase; signing out will clear the client-side session for your browser.",
      "Backups, retention policies, and storage encryption are managed by our infrastructure providers (Supabase and cloud hosting).",
    ],
  },
  {
    title: "Sharing and third parties",
    items: [
      "We do not sell your personal information.",
      "We use third-party providers to host data and run AI models (for example Supabase for storage/auth and configured AI providers for model inference). These providers process data on our behalf and are subject to their own privacy and security practices.",
      "We may disclose information if required by law or to protect the service and its users.",
    ],
  },
  {
    title: "Your choices and security",
    items: [
      "You can delete saved resumes and analyses from your account via the dashboard; contact support if you need assistance removing data from our servers.",
      "To remove locally saved drafts, clear your browser site storage (localStorage / IndexedDB) for this site.",
      "Do not submit sensitive personal data (such as government ID numbers or health details) unless absolutely necessary — review AI output before sharing or exporting it.",
      "We use reasonable technical safeguards, but no system is perfect; if you discover a security issue, please report it to us.",
    ],
  },
  {
    title: "Updates to this policy",
    items: [
      "We may update this policy as the app evolves; the last updated date appears at the top of this page.",
      "If we make material changes, we will post the changes here and, where appropriate, notify signed-in users.",
    ],
  },
];

export const metadata: Metadata = {
  title: "Privacy Policy | Career Readiness",
  description: "How Career Readiness collects, uses, stores, and shares information.",
};

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function LegalSection({ title, items, index }: Section & { index: number }) {
  return (
    <section
      id={slugify(title)}
      className="scroll-mt-24 rounded-3xl border border-[#dedad0] bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="flex items-baseline gap-3">
        <span className="font-editorial text-sm font-bold text-[#596377]">0{index + 1}</span>
        <h2 className="font-editorial text-2xl font-bold text-[#181d27]">{title}</h2>
      </div>
      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#414b5c]">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3e3bb8]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen text-[#181d27]">
      <SiteHeader />

      <main>
        <section className="px-6 pt-10 pb-8 sm:pt-14">
          <div className="mx-auto max-w-6xl px-6 pb-12 pt-14 sm:pt-18">
            <span className="crp-badge inline-flex items-center gap-2">
              Privacy Policy
            </span>
            <h1 className="font-editorial mt-5 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-[#181d27] sm:text-5xl">
              How we handle your data
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#414b5c]">
              This page explains what we collect, how we use it, and how it is stored when you use the app.
            </p>

            <div className="mt-8 grid divide-y divide-[#dedad0] overflow-hidden rounded-3xl border border-[#dedad0] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="bg-[#eceffa]/75 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#2c3275]">Sign in &amp; save</p>
                <p className="mt-2 text-sm leading-relaxed text-[#414b5c]">
                  Signing in lets you securely save resumes and analyses to your account (stored in Supabase). You can also
                  use the app without signing in — drafts persist locally until you choose to save them.
                </p>
              </div>
              <div className="bg-[#e8f3ee]/75 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#1b543f]">Browser storage</p>
                <p className="mt-2 text-sm leading-relaxed text-[#414b5c]">Your draft and preferences are saved locally in your browser.</p>
              </div>
              <div className="bg-[#e9f3f8]/75 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#1a4f66]">AI processing</p>
                <p className="mt-2 text-sm leading-relaxed text-[#414b5c]">Resume text may be processed by server-side AI features when requested.</p>
              </div>
            </div>
            <p className="mt-4 text-xs font-semibold text-[#596377]">Last updated {lastUpdated}</p>
          </div>
        </section>

        <section className="px-6 py-12 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[240px_1fr] lg:items-start">
            {/* Sticky Editorial Contents Rail */}
            <nav aria-label="Privacy policy sections" className="hidden rounded-3xl border border-[#dedad0] bg-[#f2f0ea] p-4 lg:sticky lg:top-24 lg:block">
              <ul className="space-y-1.5 text-xs font-semibold text-[#414b5c]">
                {sections.map((section, idx) => (
                  <li key={section.title}>
                    <a
                      href={`#${slugify(section.title)}`}
                      className="flex items-center gap-2 rounded-xl px-2.5 py-2 transition hover:bg-white hover:text-[#181d27]"
                    >
                      <span className="font-editorial text-[11px] font-bold text-[#596377]">0{idx + 1}</span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="grid gap-5">
              {sections.map((section, index) => (
                <LegalSection key={section.title} title={section.title} items={section.items} index={index} />
              ))}
              <div className="rounded-3xl border border-[#cfd7f0] bg-[#eceffa] px-6 py-7 text-[#181d27] sm:px-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2c3275]">Plain-language summary</p>
                <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#414b5c] sm:text-lg">
                  We use the information you enter to make the app work for you. If you want to remove locally saved data,
                  clear your browser storage. If you are not comfortable with a particular upload or prompt, do not submit
                  it.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
