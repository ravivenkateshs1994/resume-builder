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
    title: "Acceptance of these terms",
    items: [
      "By visiting or using Career Readiness, you agree to these terms.",
      "If you do not agree, do not use the service.",
      "These terms apply to the current public version of the app and any related pages or tools we provide.",
    ],
  },
  {
    title: "What the service does",
    items: [
      "The service helps you create, edit, tailor, and export resumes and analyze gaps against job descriptions.",
      "It may also parse PDF or DOCX resumes and generate supporting content such as summaries, bullets, and skills.",
      "When you sign in and choose to save your work, resumes and analyses are persisted to your account in our Supabase backend.",
      "Features may change over time as the product evolves.",
    ],
  },
  {
    title: "Your content and responsibilities",
    items: [
      "You are responsible for the accuracy, legality, and appropriateness of any content you upload, paste, or generate.",
      "Do not submit content that violates another person's rights, includes confidential information you cannot share, or breaks any law.",
      "You should review every AI-generated suggestion before using it in an application or export.",
    ],
  },
  {
    title: "AI-generated output",
    items: [
      "The app uses AI and automated processing to draft content and analyze resumes.",
      "AI output may be incomplete, inaccurate, or not suited to your goals, so always verify it.",
      "We do not guarantee that AI-generated content will get you interviews, offers, or perfect ATS results.",
      "AI processing may be performed by third-party AI providers configured by the operator; these providers receive only the content necessary to produce the requested result.",
    ],
  },
  {
    title: "Intellectual property and licenses",
    items: [
      "You keep ownership of the resume content you create or upload.",
      "You grant us permission to process that content only to provide the service you requested.",
      "The app's design, code, branding, and templates remain our property or the property of their respective owners.",
    ],
  },
  {
    title: "Prohibited use",
    items: [
      "Do not abuse the service, try to break it, scrape it, or use it to distribute malware or harmful content.",
      "Do not use the service in a way that interferes with other users or with the app's normal operation.",
      "Do not misrepresent AI-generated material as verified facts without checking it first.",
    ],
  },
  {
    title: "Availability and changes",
    items: [
      "We may update, suspend, or discontinue features at any time.",
      "The service is provided on an \"as-is\" and \"as-available\" basis.",
      "We may revise these terms when the product changes, and continued use means you accept the revised terms.",
    ],
  },
  {
    title: "Data retention",
    items: [
      "Saved resumes and analysis results for signed-in users are stored in our Supabase database and retained until you delete them or otherwise request removal.",
      "Local drafts stored in your browser persist until you clear site storage or save them to your account.",
      "Authentication sessions are managed by Supabase; signing out will clear the client-side session in your browser.",
    ],
  },
  {
    title: "Disclaimer and liability",
    items: [
      "To the maximum extent allowed by law, we disclaim warranties about accuracy, fitness for a particular purpose, and uninterrupted operation.",
      "We are not liable for decisions you make based on generated content, including job applications or hiring outcomes.",
      "Use the service at your own discretion and keep your own backup copies of important content.",
    ],
  },
];

export const metadata: Metadata = {
  title: "Terms of Service | Career Readiness",
  description: "The terms that govern use of Career Readiness and its resume tools.",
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

export default function TermsPage() {
  return (
    <div className="min-h-screen text-[#181d27]">
      <SiteHeader />

      <main>
        <section className="px-6 pt-10 pb-8 sm:pt-14">
          <div className="mx-auto max-w-6xl px-6 pb-12 pt-14 sm:pt-18">
            <span className="crp-badge inline-flex items-center gap-2">
              Terms of Service
            </span>
            <h1 className="font-editorial mt-5 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-[#181d27] sm:text-5xl">
              Terms of use
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#414b5c]">
              These terms explain what the service does, what you are responsible for, and the limits that apply when
              you use Career Readiness to create or analyze resumes.
            </p>
            <div className="mt-8 grid divide-y divide-[#dedad0] overflow-hidden rounded-3xl border border-[#dedad0] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="bg-[#eceffa]/75 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#2c3275]">Review your output</p>
                <p className="mt-2 text-sm leading-relaxed text-[#414b5c]">AI suggestions should always be checked before you submit them.</p>
              </div>
              <div className="bg-[#f8efea]/75 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#733724]">Use responsibly</p>
                <p className="mt-2 text-sm leading-relaxed text-[#414b5c]">Do not use the service to mislead employers or violate anyone&apos;s rights.</p>
              </div>
              <div className="bg-[#e8f3ee]/75 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#1b543f]">Keep backups</p>
                <p className="mt-2 text-sm leading-relaxed text-[#414b5c]">Save your own copy of anything important before you rely on it elsewhere.</p>
              </div>
            </div>
            <p className="mt-4 text-xs font-semibold text-[#596377]">Last updated {lastUpdated}</p>
          </div>
        </section>

        <section className="px-6 py-12 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[240px_1fr] lg:items-start">
            {/* Sticky Editorial Contents Rail */}
            <nav aria-label="Terms sections" className="hidden rounded-3xl border border-[#dedad0] bg-[#f2f0ea] p-4 lg:sticky lg:top-24 lg:block">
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
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2c3275]">Short summary</p>
                <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#414b5c] sm:text-lg">
                  You can use the app to build and improve your resume, but you are responsible for checking the results,
                  using the service lawfully, and making sure the content you submit is yours to share.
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
