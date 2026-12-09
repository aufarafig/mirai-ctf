"use client";

import React from "react";
import type { RouteTheme } from "./TransitionContext";

interface TransitionOverlayProps {
  overlayRef: React.RefObject<HTMLDivElement | null>;
  activeTheme: RouteTheme;
}

export default function TransitionOverlay({
  overlayRef,
  activeTheme,
}: TransitionOverlayProps) {
  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] invisible overflow-hidden opacity-0"
    >
      {/* Layer 1: Thin bright white/cyan leading-edge flash */}
      <div className="sekai-shutter-layer absolute inset-y-0 -left-[22vw] z-10 w-[144vw] -skew-x-[18deg] bg-gradient-to-r from-white via-[#E0F7FF] to-[#38BDF8] will-change-transform">
        <span className="absolute inset-y-0 right-0 w-2 bg-white/95" />
      </div>

      {/* Layer 2: Primary route accent shutter */}
      <div
        style={{ backgroundColor: activeTheme.dominant }}
        className="sekai-shutter-layer absolute inset-y-0 -left-[22vw] z-20 w-[144vw] -skew-x-[18deg] will-change-transform"
      />

      {/* Layer 3: Textured halftone dots + fine diagonal stripes (opacity 0.1) */}
      <div className="sekai-shutter-layer absolute inset-y-0 -left-[22vw] z-30 w-[144vw] -skew-x-[18deg] overflow-hidden will-change-transform">
        <div
          style={{
            backgroundColor: activeTheme.dominant,
          }}
          className="absolute inset-0 opacity-95"
        />
        {/* Halftone dots */}
        <div
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.9) 1.4px, transparent 1.5px)",
            backgroundSize: "14px 14px",
          }}
          className="absolute inset-0 opacity-10"
        />
        {/* Fine diagonal stripes */}
        <div
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, rgba(255,255,255,0.85) 0px, rgba(255,255,255,0.85) 1px, transparent 1px, transparent 10px)",
          }}
          className="absolute inset-0 opacity-10"
        />
      </div>

      {/* Sharp geometric diamond/triangle flash shards (no box) */}
      <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
        <span className="sekai-shutter-shard absolute left-[16%] top-[24%] size-4 rotate-45 bg-white will-change-transform" />
        <span className="sekai-shutter-shard absolute right-[18%] top-[28%] size-3.5 rotate-45 border-2 border-white will-change-transform" />
        <span
          style={{ clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)" }}
          className="sekai-shutter-shard absolute left-[24%] bottom-[24%] size-4 bg-white/90 will-change-transform"
        />
        <span
          style={{ clipPath: "polygon(50% 100%, 0% 0%, 100% 0%)" }}
          className="sekai-shutter-shard absolute right-[24%] bottom-[22%] size-4 bg-white/90 will-change-transform"
        />
      </div>

      {/* Frameless Center Kinetic Typography flanked by thin geometric lines */}
      <div className="relative z-50 flex h-full w-full items-center justify-center px-6">
        <div className="flex w-full max-w-3xl items-center justify-center gap-4 sm:gap-7">
          <span
            style={{ backgroundColor: activeTheme.accentText }}
            className="sekai-shutter-line h-[2px] w-12 origin-right opacity-85 sm:w-28 will-change-transform"
          />

          <div className="sekai-shutter-typo flex flex-col items-center text-center will-change-transform">
            <span
              style={{ color: activeTheme.accentText }}
              className="text-[11px] font-extrabold uppercase tracking-[0.35em] opacity-85"
            >
              {activeTheme.sublabel}
            </span>
            <p
              style={{
                color: activeTheme.accentText,
                textShadow:
                  activeTheme.accentText === "#FFFFFF"
                    ? "3px 3px 0 rgba(28,30,58,0.28)"
                    : "3px 3px 0 rgba(255,255,255,0.35)",
              }}
              className="sekai-display mt-0.5 text-4xl font-black italic uppercase tracking-wider sm:text-6xl"
            >
              {activeTheme.label}
            </p>
          </div>

          <span
            style={{ backgroundColor: activeTheme.accentText }}
            className="sekai-shutter-line h-[2px] w-12 origin-left opacity-85 sm:w-28 will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}
