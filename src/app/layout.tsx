import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import ChunkErrorHandler from "@/components/ChunkErrorHandler";
import { AppBackdrop } from "@/components/AppBackdrop";
import PwaRegister from "@/components/PwaRegister";
import { DraftHydrator } from "@/components/DraftHydrator";
import { PageTransition } from "@/components/PageTransition";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const SITE_TITLE = "Career Readiness";
const SITE_DESCRIPTION =
  "Become interview-ready with AI-powered resume tailoring, JD match analysis, skill-gap insights, and personalized learning roadmaps.";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || process.env.PUPPETEER_BASE_URL || "https://example.com";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      url: BASE_URL,
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      inLanguage: "en-US",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${BASE_URL}/#app`,
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: BASE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "AI resume tailoring",
        "Job description match analysis",
        "Skill gap insights",
        "Learning roadmaps",
        "PDF and DOCX export",
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_TITLE}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_TITLE,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/career-readiness-desktop-logo.png",
  },
  metadataBase: new URL(BASE_URL),
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      en: "/",
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: BASE_URL,
    siteName: SITE_TITLE,
    // opengraph-image.tsx auto-generates the og:image at 1200x630
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image"],
  },
  appleWebApp: {
    capable: true,
    title: SITE_TITLE,
    statusBarStyle: "default",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  other: {
    "geo.region": "US",
    "geo.placename": "United States",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf9f6",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/career-readiness-favicon.png" sizes="32x32" type="image/png" />
        <link rel="shortcut icon" href="/career-readiness-favicon.png" />
        <link rel="apple-touch-icon" href="/career-readiness-desktop-logo.png" sizes="180x180" />
      </head>
      <body className={`${jakarta.variable} ${playfair.variable} relative isolate overflow-x-hidden bg-[#faf9f6] text-[#181d27] antialiased`}>
        <a href="#content" className="skip-link">
          Skip to main content
        </a>
        {/* SVG sharpen filter removed per user request */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ChunkErrorHandler />
        <PwaRegister />
        <DraftHydrator />
        <AppBackdrop />
        <div className="relative z-10">
          <main id="content" role="main"><PageTransition>{children}</PageTransition></main>
        </div>
      </body>
    </html>
  );
}
