"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";

export default function LoginPage() {
  const { isLoggedIn, userEmail, signOut, signInWithPassword, supabase } = useSupabaseAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const emailRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onLogin() {
    setLoading(true);
    setMessage(null);
    const err = await signInWithPassword(email, password);
    setLoading(false);
    if (err) {
      setMessage(err);
      return;
    }
    setMessage("Logged in.");
  }

  useEffect(() => {
    if (isLoggedIn) router.push("/dashboard");
  }, [isLoggedIn, router]);

  return (
    <div className="home-shell crp-shell relative isolate min-h-screen text-[#181d27]">
      <SiteHeader />
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-140px)] w-full max-w-5xl items-center px-4 py-12 sm:px-6">
        <div className="relative w-full">
          {/* Offset Pastel Backing Sheets */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2.5 hidden -rotate-[1.2deg] rounded-[42px] border border-[#e6d7b3] bg-[#faf4e4] sm:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 hidden rotate-[1deg] rounded-[42px] border border-[#c3ddd0] bg-[#e8f3ee]/85 sm:block"
          />

          <section className="relative grid w-full overflow-hidden rounded-[38px] border border-[#d6d1c4] bg-white p-2 shadow-[0_28px_65px_-34px_rgba(24,29,39,0.2)] sm:p-3 lg:grid-cols-[0.95fr_1.05fr] lg:gap-3">
            {/* Left: Sculpted Periwinkle Editorial Folio */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[30px] border border-[#cfd7f0] bg-gradient-to-br from-[#eceffa] via-[#f3f5fc] to-[#e9f3f8] p-7 sm:p-9">
              <span
                aria-hidden="true"
                className="font-editorial pointer-events-none absolute right-6 top-4 select-none text-7xl italic text-[#2c3275]/10"
              >
                §
              </span>

              <div className="relative">
                <p className="inline-block rounded-full border border-[#cfd7f0] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#2c3275]">
                  Workspace signal
                </p>
                <div className="mt-6 space-y-3">
                  {[
                    "Resume drafts stay tied to your account.",
                    "Analysis, templates, and job matching follow you across sessions.",
                    "Your workspace returns ready to continue, not to restart.",
                  ].map((item, index) => (
                    <div key={item} className="rounded-2xl border border-[#cfd7f0]/90 bg-white/95 p-4 shadow-2xs">
                      <div className="flex items-start gap-3">
                        <div className="font-editorial italic flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#181d27] text-xs font-bold text-white">
                          0{index + 1}
                        </div>
                        <p className="text-sm leading-relaxed text-[#414b5c]">{item}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Crisp White Paper Sign-In Sheet */}
            <div className="flex flex-col justify-center rounded-[30px] bg-white p-7 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2c3275]">Account access</p>
              <h1 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-[#181d27] sm:text-4xl">Sign in</h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#414b5c]">
                Sign in to continue your workspace, keep your resume drafts synced, and return to the analysis flow.
              </p>

              {!supabase && (
                <p className="mt-4 rounded-xl border border-[#e6d7b3] bg-[#faf4e4] p-3 text-sm text-[#664e14]">
                  Supabase is not configured. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
                </p>
              )}

              {isLoggedIn ? (
                <div className="mt-6 rounded-2xl border border-[#c3ddd0] bg-[#e8f3ee] p-4">
                  <p className="text-sm font-medium text-[#1b543f]">Logged in as {userEmail}</p>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="mt-3 rounded-full border border-[#c3ddd0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#1b543f] hover:bg-[#faf9f6]"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="mt-6 space-y-3.5">
                  <div>
                    <label htmlFor="login-email" className="sr-only">Email</label>
                    <input
                      id="login-email"
                      ref={emailRef}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="crp-input w-full"
                    />
                  </div>
                  <div>
                    <label htmlFor="login-password" className="sr-only">Password</label>
                    <input
                      id="login-password"
                      ref={passwordRef}
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="crp-input w-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void onLogin()}
                    disabled={loading || !email.trim() || !password || !supabase}
                    className="crp-btn-primary inline-flex min-h-[44px] w-full items-center justify-center px-6 py-2.5 text-sm sm:w-auto"
                  >
                    {loading ? "Signing in..." : "Sign in"}
                  </button>
                </div>
              )}

              {message && (
                <p role="status" aria-live="polite" className="mt-4 text-sm font-medium text-[#414b5c]">
                  {message}
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
