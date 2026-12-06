import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Career Readiness",
    short_name: "Career Readiness",
    description: "AI-powered resume tailoring, JD match analysis, and learning roadmaps.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#faf9f6",
    theme_color: "#181d27",
    orientation: "portrait",
    icons: [
      {
        src: "/career-readiness-favicon.png",
        sizes: "32x32",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/career-readiness-desktop-logo.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

