import Link from "next/link";
import { ArrowRight, FileSearch, Home } from "lucide-react";
import { NotFoundArt } from "@/components/ui/Illustrations";

export default function NotFound() {
  return (
    <main className="crp-shell flex min-h-screen items-center bg-[#faf9f6] px-6 py-16 text-[#181d27]">
      <div className="mx-auto grid w-full max-w-5xl divide-y divide-[#dedad0] overflow-hidden rounded-3xl border border-[#dedad0] bg-white shadow-[0_24px_64px_-32px_rgba(24,29,39,0.12)] lg:grid-cols-[1.05fr_0.95fr] lg:divide-x lg:divide-y-0">
        <div className="p-8 sm:p-10">
          <div className="crp-badge inline-flex items-center gap-2">
            <FileSearch className="h-3.5 w-3.5" />
            Page not found
          </div>
          <h1 className="font-editorial mt-4 text-3xl font-bold tracking-tight text-[#181d27] sm:text-4xl">
            This page wandered off the map.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#414b5c] sm:text-base">
            The route you tried does not exist here, but the rest of the workspace is ready when you are.
          </p>
        </div>

        <div className="flex flex-col justify-center bg-[#eceffa] p-8 sm:p-10">
          <NotFoundArt className="mx-auto mb-6 h-40 w-auto sm:h-48" />
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2c3275]">Quick actions</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link href="/" className="crp-btn-primary inline-flex items-center justify-center gap-2 px-4 py-3 text-sm">
              <Home className="h-4 w-4" />
              Go home
            </Link>
            <Link href="/create" className="crp-btn-secondary inline-flex items-center justify-center gap-2 bg-white px-4 py-3 text-sm">
              <ArrowRight className="h-4 w-4" />
              Start a scan
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
