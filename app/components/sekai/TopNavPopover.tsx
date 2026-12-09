"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import {
  BookOpen,
  Flag,
  Home,
  LogIn,
  Menu,
  Trophy,
  X,
} from "lucide-react";

const NAV_CARDS = [
  {
    href: "/challenges",
    title: "CHALLENGES",
    watermark: "CHALLENGES",
    accent: "#47C4EE",
    icon: Flag,
  },
  {
    href: "/scoreboard",
    title: "SCOREBOARD",
    watermark: "SCOREBOARD",
    accent: "#F25F8B",
    icon: Trophy,
  },
  {
    href: "/courses",
    title: "COURSES",
    watermark: "COURSES",
    accent: "#34D399",
    icon: BookOpen,
  },
  {
    href: "/",
    title: "HOME",
    watermark: "HOME",
    accent: "#6366F1",
    icon: Home,
  },
];

export default function TopNavPopover() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const popoverRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open || !popoverRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        popoverRef.current,
        { opacity: 0, scale: 0.92, y: -10 },
        { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }
      );
      gsap.fromTo(
        ".sekai-nav-card",
        { opacity: 0, y: 10, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.28,
          stagger: 0.04,
          ease: "back.out(1.5)",
          delay: 0.04,
        }
      );
    }, popoverRef);

    return () => ctx.revert();
  }, [open]);

  const handleButtonHover = (hovering: boolean) => {
    if (!burgerRef.current) return;
    gsap.to(burgerRef.current, {
      scale: hovering ? 1.07 : 1,
      duration: 0.22,
      ease: "back.out(1.7)",
    });
  };

  return (
    <div className="sekai-font">
      {/* Top-right floating controls */}
      <div className="fixed right-4 top-4 z-40 flex items-center gap-2.5 sm:right-6 sm:top-5">
        <Link
          href="/login"
          className="flex items-center gap-2 rounded-lg bg-[#3E3D6E]/80 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur-md transition-transform hover:scale-[1.03] active:scale-[0.97]"
        >
          <span className="size-1.5 rounded-full bg-[#2ECC71]" />
          <span className="hidden sm:inline">MiraiCTF • Online</span>
          <span className="sm:hidden">Online</span>
        </Link>

        <button
          ref={burgerRef}
          type="button"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          onMouseEnter={() => handleButtonHover(true)}
          onMouseLeave={() => handleButtonHover(false)}
          className="flex size-11 items-center justify-center rounded-full bg-white text-[#3E3D6E] shadow-md active:scale-95"
        >
          {open ? <X className="size-5 stroke-[2.5]" /> : <Menu className="size-5 stroke-[2.5]" />}
        </button>
      </div>

      {/* Backdrop + 2x2 Floating Grid Popover */}
      {open && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close navigation popover"
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full bg-[#2C2F47]/25 backdrop-blur-[1px]"
          />

          <div
            ref={popoverRef}
            className="absolute right-4 top-18 w-[calc(100vw-2rem)] max-w-[400px] rounded-2xl border border-white/30 bg-[#5B5E86]/88 p-3.5 shadow-[0_24px_60px_rgba(24,26,48,0.45)] backdrop-blur-xl sm:right-6 sm:top-20"
          >
            <div className="grid grid-cols-2 gap-2.5">
              {NAV_CARDS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`sekai-nav-card group relative flex h-26 flex-col justify-between overflow-hidden rounded-xl bg-white p-3 text-[#41405f] shadow-md transition-transform hover:scale-[1.03] active:scale-[0.97] ${
                      isActive ? "ring-2 ring-[#47C4EE]" : ""
                    }`}
                  >
                    {/* Top-left dark rectangular title tag */}
                    <span className="relative z-10 w-max bg-[#41405f] px-2.5 py-0.5 text-[11px] font-black tracking-wide text-white">
                      {item.title}
                    </span>

                    {/* Subtle outline watermark behind */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 left-2 z-0 whitespace-nowrap text-2xl font-black tracking-tight text-transparent [-webkit-text-stroke:1px_rgba(65,64,95,0.16)]"
                    >
                      {item.watermark}
                    </span>

                    {/* Colored icon bottom-right */}
                    <div className="relative z-10 flex items-end justify-end">
                      <Icon
                        style={{ color: item.accent }}
                        className="size-8 stroke-[2.2] transition-transform duration-200 group-hover:scale-110"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={`sekai-nav-card group relative mt-2.5 flex items-center justify-between overflow-hidden rounded-xl bg-white px-3.5 py-2.5 text-[#41405f] shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98] ${
                pathname === "/login" || pathname.startsWith("/Auth")
                  ? "ring-2 ring-[#F25F8B]"
                  : ""
              }`}
            >
              <span className="bg-[#41405f] px-2.5 py-0.5 text-[11px] font-black tracking-wide text-white">
                LOGIN / PROFILE
              </span>
              <LogIn className="size-5 text-[#F25F8B] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
