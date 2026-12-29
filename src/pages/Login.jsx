"use client";

import Image from "@/lib/nx/image";
import Link from "@/lib/nx/link";
import { Suspense, useState } from "react";
import { useActionState } from "react";
import { useSearchParams, useRouter } from "@/lib/nx/navigation";
import { useAuth } from "@/lib/auth";
import { loadSupabase } from "@/lib/supabase/load";
import Seo from "@/components/Seo";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Gauge,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const initialState = { status: "idle", message: "" };

const HIGHLIGHTS = [
  { icon: Gauge, label: "Real-time visibility" },
  { icon: Users, label: "Unified team workspace" },
  { icon: ShieldCheck, label: "Permissioned access" },
];

// Only allow same-site relative redirects (no open redirect). "" = none given.
function safeNext(value) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "";
}

function NextRedirectField() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "";
  return <input type="hidden" name="next" value={next} />;
}

// Where to go after a successful sign-in, by account type:
// admin -> ?next= (never an /employee one) or /admin; employee -> /employee (or an /employee ?next=);
// anyone else -> ?next= or /admin (which shows "Not authorised").
async function lastRoleIsAdmin(supabase) {
  try {
    const { data } = await supabase.auth.getUser();
    const key = data?.user?.id ? window.localStorage.getItem(`zt-active-role:${data.user.id}`) : null;
    return ["super_admin", "admin", "hr"].includes(key);
  } catch {
    return false;
  }
}

async function destinationAfterSignIn(next) {
  const supabase = await loadSupabase();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  const { data: me, error } = await supabase.rpc("ep_me");
  // An Employee Portal account starts in the portal; if its role may open admin pages, it opens them
  // from there (or follows an /admin link). Other admin accounts go to the admin dashboard.
  if (!error && me) {
    if (isAdmin === true && next.startsWith("/admin")) return next;
    // Several roles (migration 269): start where the role chosen last time on this browser works.
    if (isAdmin === true && !next.startsWith("/employee") && (await lastRoleIsAdmin(supabase))) return "/admin";
    return next.startsWith("/employee") ? next : "/employee";
  }
  if (isAdmin === true) return next && !next.startsWith("/employee") ? next : "/admin";
  // An employee whose portal access was turned off by the admin sees that message there.
  const { data: access } = await supabase.rpc("ep_my_access");
  if (access === "disabled") return "/employee";
  return next || "/admin";
}

/** Shown after an employee changed their temporary password (?changed=1). */
function PasswordChangedNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("changed") !== "1") return null;
  return (
    <p role="status" className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-sm font-medium text-emerald-200">
      Password changed. Sign in with your new password.
    </p>
  );
}

export default function LoginPage() {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [showPassword, setShowPassword] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();

  // Sign in with supabase-js, then go to the admin side or the
  // Employee Portal depending on the account (see destinationAfterSignIn).
  async function signInAction(prevState, formData) {
    const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString();
    const next = safeNext(formData.get("next")?.toString());

    if (!email || !password) {
      return { status: "error", message: "Please enter your email and password." };
    }

    const { error } = await signIn(email, password);
    if (error) {
      return { status: "error", message: "Invalid email or password." };
    }

    router.replace(await destinationAfterSignIn(next).catch(() => next || "/admin"));
    return { status: "success", message: "" };
  }

  const [state, formAction, isPending] = useActionState(signInAction, initialState);

  return (
    <>
    <Seo noindex />
    <section className="relative isolate flex min-h-dvh items-center justify-center overflow-y-auto bg-[#0b0e17] px-4 pb-8 pt-20 sm:px-6 sm:py-10">
      {/* Background lives in its own fixed layer, independent of section
          height, so it always covers the full viewport — and never gets
          clipped or scrolled away — no matter how tall the content grows
          on small/short screens. `isolate` above pins this section as its
          own stacking context so z-0 here reliably sits behind the card
          instead of escaping to the page root and landing behind the
          section's own solid background. */}
      <div aria-hidden="true" className="fixed inset-0 z-0">
        <Image
          src="/robo.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-70 saturate-[1.05] contrast-[1.05]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 70% at 50% 50%, rgba(11,14,23,0.78) 0%, rgba(11,14,23,0.62) 45%, rgba(11,14,23,0.42) 75%, rgba(11,14,23,0.25) 100%)",
          }}
        />
      </div>

      <Link
        href="/"
        className="group absolute left-6 top-6 z-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-transparent hover:bg-gradient-to-r hover:from-[#f96706] hover:to-[#3089a6] hover:text-white"
      >
        <ArrowLeft
          className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        Back to Home
      </Link>

      <div className="zt-login-fade-in relative z-[1] w-full max-w-md" style={{ animationDelay: "0.05s" }}>
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2.5">
            <Image
              src="/zyllo-icon.png"
              alt=""
              width={500}
              height={273}
              priority
              className="h-10 w-auto drop-shadow-[0_2px_14px_rgba(0,0,0,0.6)] sm:h-12"
            />
            <span className="text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
              <span className="bg-gradient-to-b from-[#ffd9a0] via-[#f96706] to-[#a83e07] bg-clip-text text-transparent">
                Zyllo
              </span>{" "}
              <span className="bg-gradient-to-b from-[#bfe6f2] via-[#3089a6] to-[#173a52] bg-clip-text text-transparent">
                Tech
              </span>
            </span>
          </div>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-[#f96706] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI-Driven Software Delivery
          </span>
        </div>

        {/* Gradient border frame — orange-to-blue, matching the logo's own color combination */}
        <div className="mt-7 rounded-[1.75rem] bg-gradient-to-br from-[#f96706] via-[#ffb15c]/70 to-[#3089a6] p-[2px] shadow-2xl shadow-black/70">
          <div className="relative overflow-hidden rounded-[1.65rem] bg-[#0d1220] p-7 backdrop-blur-2xl sm:p-9">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#f96706]/20 blur-[80px]"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-[#3089a6]/20 blur-[80px]"
            />

            <div className="relative">
              {/* Sign In / Sign Up segmented toggle */}
              <div className="mx-auto flex w-full max-w-[15rem] rounded-full border border-white/10 bg-white/5 p-1">
                <button
                  type="button"
                  onClick={() => setMode("signin")}
                  className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-all duration-200 ${
                    mode === "signin"
                      ? "bg-gradient-to-r from-[#f96706] to-[#3089a6] text-white shadow-[0_1px_2px_rgba(16,26,58,0.08)]"
                      : "text-white/50 hover:text-white/80"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-all duration-200 ${
                    mode === "signup"
                      ? "bg-gradient-to-r from-[#f96706] to-[#3089a6] text-white shadow-[0_1px_2px_rgba(16,26,58,0.08)]"
                      : "text-white/50 hover:text-white/80"
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {mode === "signin" ? (
                <>
                  <h1 className="mt-6 text-center text-2xl font-bold text-white">Welcome back</h1>
                  <p className="mt-1.5 text-center text-sm text-white/60">
                    Sign in to your Zyllo Tech account
                  </p>

                  <form action={formAction} className="mt-6 flex flex-col gap-3.5">
                    <Suspense fallback={null}>
                      <PasswordChangedNotice />
                    </Suspense>
                    <Suspense fallback={<input type="hidden" name="next" value="" />}>
                      <NextRedirectField />
                    </Suspense>

                    <div>
                      <label htmlFor="email" className="mb-1 block text-sm font-medium text-white/80">
                        Email
                      </label>
                      <div className="relative">
                        <Mail
                          className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white/40"
                          aria-hidden="true"
                        />
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder="you@company.com"
                          className="w-full rounded-lg border border-white/20 bg-white/[0.08] py-2.5 pl-10 pr-3.5 text-base text-white lg:text-sm placeholder:text-white/30 outline-none transition-all duration-200 focus:border-[#f96706]/60 focus:shadow-[0_0_0_3px_rgba(249,103,6,0.12),0_0_20px_-6px_rgba(48,137,166,0.5)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="password" className="mb-1 block text-sm font-medium text-white/80">
                        Password
                      </label>
                      <div className="relative">
                        <Lock
                          className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white/40"
                          aria-hidden="true"
                        />
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          placeholder="Enter your password"
                          className="w-full rounded-lg border border-white/20 bg-white/[0.08] py-2.5 pl-10 pr-11 text-base text-white lg:text-sm placeholder:text-white/30 outline-none transition-all duration-200 focus:border-[#3089a6]/60 focus:shadow-[0_0_0_3px_rgba(48,137,166,0.12),0_0_20px_-6px_rgba(249,103,6,0.5)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((show) => !show)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-white/40 transition-colors hover:text-white"
                        >
                          {showPassword ? (
                            <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                          ) : (
                            <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {state.status === "error" && (
                      <p className="text-sm font-medium text-red-400">{state.message}</p>
                    )}

                    <button
                      type="submit"
                      disabled={isPending}
                      className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#f96706] to-[#f96706] bg-[length:200%_100%] bg-left px-6 py-3 text-sm font-semibold text-white shadow-[0_20px_25px_-5px_rgba(249,103,6,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-right hover:from-[#f96706] hover:to-[#3089a6] hover:shadow-[0_20px_25px_-5px_rgba(48,137,166,0.45)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isPending ? "Signing in..." : "Sign In"}
                    </button>
                  </form>
                </>
              ) : (
                <div className="mt-6 flex flex-col items-center text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#f96706] to-[#3089a6]">
                    <Users className="h-[22px] w-[22px] text-white" aria-hidden="true" />
                  </span>
                  <h1 className="mt-4 text-2xl font-bold text-white">Request access</h1>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/60">
                    Zyllo Tech accounts are provisioned by our team — there&apos;s no
                    public self sign-up. Reach out and we&apos;ll set one up for you.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#f96706] to-[#3089a6] px-6 py-3 text-sm font-semibold text-white shadow-[0_20px_25px_-5px_rgba(249,103,6,0.35)] transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Contact Us
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}

              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/10 pt-5">
                {HIGHLIGHTS.map((item) => (
                  <div key={item.label} className="flex flex-col items-center gap-1 text-center">
                    <item.icon className="h-4 w-4 text-[#f96706]" aria-hidden="true" />
                    <span className="text-[10.5px] font-medium leading-tight text-white/50">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-white/35">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Access is restricted to authorized Zyllo Tech accounts
        </p>
      </div>

      <style>{`
        .zt-login-fade-in {
          opacity: 0;
          animation: ztLoginFadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes ztLoginFadeIn {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
    </>
  );
}
