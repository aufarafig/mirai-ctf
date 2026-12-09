"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Radio,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  Users,
} from "lucide-react";
import TransitionLink from "@/components/transition/TransitionLink";
import SekaiBackground from "./SekaiBackground";
import BurgerNavigation from "../BurgerNavigation";
import Phone from "../phone";

interface AuthViewProps {
  initialTab?: "login" | "register";
}

export default function AuthView({ initialTab = "login" }: AuthViewProps) {
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [teamName, setTeamName] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const ticketRef = useRef<HTMLDivElement>(null);
  const headerBannerRef = useRef<HTMLDivElement>(null);
  const formFieldsRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);

  const isLogin = tab === "login";

  // Smooth GSAP micro-interaction when switching between LOGIN and REGISTER
  useEffect(() => {
    if (!ticketRef.current) return;
    const ctx = gsap.context(() => {
      if (headerBannerRef.current) {
        gsap.fromTo(
          headerBannerRef.current,
          { opacity: 0.72, x: isLogin ? -18 : 18 },
          {
            opacity: 1,
            x: 0,
            duration: 0.32,
            ease: "power3.out",
            clearProps: "x,opacity",
          }
        );
      }

      if (formFieldsRef.current) {
        const fields = formFieldsRef.current.querySelectorAll<HTMLElement>(
          ".auth-field-anim"
        );
        gsap.fromTo(
          fields,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.28,
            stagger: 0.045,
            ease: "power3.out",
            clearProps: "y,opacity",
          }
        );
      }
    }, ticketRef);

    return () => ctx.revert();
  }, [isLogin, tab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      setStatusMsg(
        `Session preview ready for "${username || "Player"}". Backend auth is not connected yet.`
      );
    } else {
      setStatusMsg(
        `Account preview created for "${username || "NewPlayer"}"${
          teamName ? ` [${teamName}]` : ""
        }. Backend registration is not connected yet.`
      );
    }
  };

  const handleCtaHover = (hovering: boolean) => {
    if (!ctaRef.current) return;
    gsap.to(ctaRef.current, {
      scale: hovering ? 1.02 : 1,
      duration: 0.22,
      ease: "back.out(1.7)",
    });
  };

  return (
    <div className="sekai-font relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden px-4 pb-8 pt-4 lg:h-screen lg:flex-row lg:overflow-hidden lg:px-8 lg:pb-0">
      <SekaiBackground />
      <BurgerNavigation />

      {/* Top-Left Back Button */}
      <TransitionLink
        href="/"
        aria-label="Back to home"
        className="fixed left-4 top-4 z-30 flex size-12 items-center justify-center rounded-full bg-white text-[#3E3D6E] shadow-lg transition-transform hover:scale-105 active:scale-95 sm:left-6 sm:top-6 sm:size-14"
      >
        <ArrowLeft className="size-5 stroke-[2.5] sm:size-6" />
      </TransitionLink>

      {/* LEFT SIDE: Logo + Decorative "PLAYER ACCESS PASS" Card */}
      <section className="flex w-full flex-col items-center justify-center gap-6 px-2 pt-16 pb-6 lg:w-[45%] lg:px-6 lg:py-8">
        <div className="flex justify-center">
          <Image
            src="/images/logo.png"
            alt="MiraiCTF"
            width={460}
            height={230}
            priority
            className="h-auto w-[250px] drop-shadow-[0_12px_28px_rgba(30,32,68,0.28)] sm:w-[340px] lg:w-[410px]"
          />
        </div>

        {/* Decorative Player Access Pass Card */}
        <div className="relative w-full max-w-[430px] overflow-hidden rounded-2xl border-2 border-white bg-white/92 p-5 text-[#262948] shadow-[0_18px_45px_rgba(34,36,68,0.22)] backdrop-blur-md">
          {/* Dynamic Left Accent Strip */}
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-2 transition-colors duration-300 ${
              isLogin
                ? "bg-gradient-to-b from-[#9B72FF] to-[#38BDF8]"
                : "bg-gradient-to-b from-[#F06E78] to-[#F43F5E]"
            }`}
          />

          <div className="pl-3">
            {/* Top Status Row */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#52567A]">
                <Ticket className="size-3.5 text-[#9B72FF]" />
                STAGE ENTRY • SEASON 2026
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2ECC71]/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#15803D]">
                <Radio className="size-3 animate-pulse text-[#16A34A]" />
                SERVER ONLINE
              </span>
            </div>

            {/* Bold Italic Title */}
            <h2 className="sekai-display mt-2 text-2xl font-black italic uppercase tracking-tight text-[#262948] sm:text-[26px]">
              PLAYER ACCESS PASS
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[#5E6488]">
              Authenticate to unlock challenges, track solves, and climb the live rankings.
            </p>

            {/* Arena Chips */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#38BDF8]/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7]">
                ARENA: LIVE
              </span>
              <span className="rounded-md bg-[#9B72FF]/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#6D28D9]">
                FORMAT: JEOPARDY
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#F06E78]/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#E11D48]">
                <ShieldCheck className="size-3" />
                MIRAI AUTH
              </span>
            </div>

            {/* Geometric Barcode & Serial Strip */}
            <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#CBD5E1] pt-3">
              <div className="flex items-center gap-[3px]" aria-hidden="true">
                {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 1, 2, 4].map(
                  (w, idx) => (
                    <span
                      key={idx}
                      style={{ width: `${w * 2}px` }}
                      className="h-5 rounded-[1px] bg-[#363A54]/80"
                    />
                  )
                )}
              </div>
              <span className="font-mono text-[10px] font-bold tracking-widest text-[#64748B]">
                MIRAI-2026-PASS
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT SIDE: Stationary Tilted Phone (lg:-rotate-3) with Full-Bleed Player Ticket UI */}
      <section className="w-full lg:mt-4 lg:h-screen lg:w-[53%] lg:-rotate-3 max-md:h-auto [&>div>div:last-child>div]:!p-0 [&>div>div:last-child>div]:!overflow-hidden">
        <Phone>
          <div
            ref={ticketRef}
            className="flex h-full w-full flex-col justify-between bg-white text-[#262948] lg:h-[calc(100vh-52px)]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(95,100,137,0.12) 1px, transparent 1px)",
              backgroundSize: "14px 14px",
            }}
          >
            {/* TOP SECTION: Full-Bleed Dynamic Colored Header Banner + Skewed Tab Switcher */}
            <div className="shrink-0">
              <div
                ref={headerBannerRef}
                className={`relative overflow-hidden px-6 pb-5 pt-11 text-white transition-colors duration-300 sm:px-9 sm:pt-13 ${
                  isLogin
                    ? "bg-gradient-to-r from-[#9B72FF] via-[#6366F1] to-[#38BDF8]"
                    : "bg-gradient-to-r from-[#F06E78] via-[#FB7185] to-[#F43F5E]"
                }`}
              >
                {/* Diagonal stripe texture */}
                <div
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(-45deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 2px, transparent 2px, transparent 12px)",
                  }}
                  className="pointer-events-none absolute inset-0"
                />

                {/* Faint Italic Watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 right-5 text-6xl font-black italic uppercase tracking-tighter text-white/15 select-none"
                >
                  {isLogin ? "LOGIN" : "ENTRY"}
                </span>

                {/* Thin status strip flanking top notch */}
                <div className="relative z-10 mb-3 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-white/85">
                  <span>MIRAI PASS</span>
                  <span>STAGE ENTRY</span>
                </div>

                <div className="relative z-10 flex items-end justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-sm">
                      <Sparkles className="size-3" />
                      {isLogin ? "STAGE ACCESS TERMINAL" : "REGISTER PLAYER PASS"}
                    </span>
                    <h1 className="sekai-display mt-1.5 text-2xl font-black italic uppercase tracking-tight sm:text-3xl">
                      {isLogin ? "PLAYER LOGIN" : "NEW ENTRY"}
                    </h1>
                  </div>
                  <span className="hidden rounded-xl border border-white/40 bg-white/15 px-3 py-1 font-mono text-xs font-black tracking-wider sm:inline-block">
                    PASS #2026
                  </span>
                </div>
              </div>

              {/* Rhythm-Game Skewed Tab Switcher */}
              <div className="px-6 pt-4 sm:px-9">
                <div className="mx-auto grid w-full max-w-[360px] -skew-x-12 grid-cols-2 gap-1.5 rounded-xl border-2 border-[#D8DCEB] bg-[#EEF1F8] p-1.5 shadow-inner">
                  <button
                    type="button"
                    onClick={() => {
                      setTab("login");
                      setStatusMsg(null);
                    }}
                    className={`rounded-lg py-2 text-xs font-black uppercase tracking-widest transition-all ${
                      isLogin
                        ? "bg-gradient-to-r from-[#9B72FF] to-[#38BDF8] text-white shadow-md"
                        : "text-[#5A5F7D] hover:bg-white/70"
                    }`}
                  >
                    <span className="inline-block skew-x-12 italic">LOGIN</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab("register");
                      setStatusMsg(null);
                    }}
                    className={`rounded-lg py-2 text-xs font-black uppercase tracking-widest transition-all ${
                      !isLogin
                        ? "bg-gradient-to-r from-[#F06E78] to-[#F43F5E] text-white shadow-md"
                        : "text-[#5A5F7D] hover:bg-white/70"
                    }`}
                  >
                    <span className="inline-block skew-x-12 italic">
                      REGISTER
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* MIDDLE & BOTTOM SECTION: Form Fields + Action CTA & Footer */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-1 flex-col justify-between px-6 pb-5 pt-2 sm:px-9 sm:pb-6"
            >
              <div
                ref={formFieldsRef}
                className="flex flex-1 flex-col justify-center gap-3"
              >
                {/* Username */}
                <div className="auth-field-anim">
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#4A4E6E]">
                    {isLogin ? "Username or Email" : "Username"}
                  </label>
                  <div
                    className={`flex items-center gap-2.5 rounded-xl border-2 border-[#D4D8EC] bg-[#F8F9FD] px-3.5 py-2.5 transition-colors ${
                      isLogin
                        ? "focus-within:border-[#9B72FF] focus-within:bg-white"
                        : "focus-within:border-[#F06E78] focus-within:bg-white"
                    }`}
                  >
                    <User
                      className={`size-4 shrink-0 ${
                        isLogin ? "text-[#9B72FF]" : "text-[#F06E78]"
                      }`}
                    />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={
                        isLogin ? "shio_rhythm or email" : "shio_rhythm"
                      }
                      className="min-w-0 flex-1 bg-transparent text-sm font-bold text-[#262948] outline-none placeholder:text-[#94A3B8]"
                    />
                  </div>
                </div>

                {/* Register-only fields */}
                {!isLogin && (
                  <>
                    <div className="auth-field-anim">
                      <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#4A4E6E]">
                        Email Address
                      </label>
                      <div className="flex items-center gap-2.5 rounded-xl border-2 border-[#D4D8EC] bg-[#F8F9FD] px-3.5 py-2.5 transition-colors focus-within:border-[#F06E78] focus-within:bg-white">
                        <Mail className="size-4 shrink-0 text-[#F06E78]" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="player@miraictf.local"
                          className="min-w-0 flex-1 bg-transparent text-sm font-bold text-[#262948] outline-none placeholder:text-[#94A3B8]"
                        />
                      </div>
                    </div>

                    <div className="auth-field-anim">
                      <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#4A4E6E]">
                        Team Name{" "}
                        <span className="font-semibold text-[#94A3B8]">
                          (Optional)
                        </span>
                      </label>
                      <div className="flex items-center gap-2.5 rounded-xl border-2 border-[#D4D8EC] bg-[#F8F9FD] px-3.5 py-2.5 transition-colors focus-within:border-[#F06E78] focus-within:bg-white">
                        <Users className="size-4 shrink-0 text-[#F06E78]" />
                        <input
                          type="text"
                          value={teamName}
                          onChange={(e) => setTeamName(e.target.value)}
                          placeholder="e.g. KanonSec"
                          className="min-w-0 flex-1 bg-transparent text-sm font-bold text-[#262948] outline-none placeholder:text-[#94A3B8]"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Password */}
                <div className="auth-field-anim">
                  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#4A4E6E]">
                    Password
                  </label>
                  <div
                    className={`flex items-center gap-2.5 rounded-xl border-2 border-[#D4D8EC] bg-[#F8F9FD] px-3.5 py-2.5 transition-colors ${
                      isLogin
                        ? "focus-within:border-[#9B72FF] focus-within:bg-white"
                        : "focus-within:border-[#F06E78] focus-within:bg-white"
                    }`}
                  >
                    <Lock
                      className={`size-4 shrink-0 ${
                        isLogin ? "text-[#9B72FF]" : "text-[#F06E78]"
                      }`}
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="min-w-0 flex-1 bg-transparent text-sm font-bold text-[#262948] outline-none placeholder:text-[#94A3B8]"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="text-[#64748B] hover:text-[#262948]"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* BOTTOM SECTION: 3D Arcade CTA + Back to Home */}
              <div className="shrink-0 pt-2">
                <button
                  ref={ctaRef}
                  type="submit"
                  onMouseEnter={() => handleCtaHover(true)}
                  onMouseLeave={() => handleCtaHover(false)}
                  className={`sekai-display w-full rounded-xl py-3.5 text-sm font-black italic uppercase tracking-widest text-white transition-all active:translate-y-[3px] active:shadow-none ${
                    isLogin
                      ? "bg-gradient-to-r from-[#9B72FF] via-[#6366F1] to-[#38BDF8] shadow-[0_5px_0_#3C367A]"
                      : "bg-gradient-to-r from-[#F06E78] to-[#F43F5E] shadow-[0_5px_0_#9F1239]"
                  }`}
                >
                  {isLogin ? "START SESSION" : "CREATE ACCOUNT"}
                </button>

                {statusMsg && (
                  <div
                    aria-live="polite"
                    className={`mt-2.5 rounded-xl border-2 px-3.5 py-2 text-xs font-bold ${
                      isLogin
                        ? "border-[#9B72FF]/35 bg-[#9B72FF]/10 text-[#4C1D95]"
                        : "border-[#F06E78]/35 bg-[#F06E78]/10 text-[#9F1239]"
                    }`}
                  >
                    {statusMsg}
                  </div>
                )}

                <div className="mt-3 flex justify-center border-t border-dashed border-[#D4D8EC] pt-3">
                  <TransitionLink
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4A4E6E] transition hover:text-[#262948]"
                  >
                    <ArrowLeft className="size-3.5" />
                    Back to Home
                  </TransitionLink>
                </div>
              </div>
            </form>
          </div>
        </Phone>
      </section>
    </div>
  );
}
