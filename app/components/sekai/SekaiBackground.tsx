"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function SekaiBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const orbs = gsap.utils.toArray<HTMLElement>(".sekai-bokeh-orb");
      orbs.forEach((orb, index) => {
        gsap.to(orb, {
          y: index % 2 === 0 ? -20 : 20,
          x: index % 2 === 0 ? 14 : -14,
          scale: index % 2 === 0 ? 1.06 : 0.95,
          duration: 5 + index * 0.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Bright, airy pastel anime street wash */}
      <div className="absolute inset-0 bg-white/15 backdrop-blur-[5px]" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#B8C4F0]/20 via-transparent to-[#F7C6D9]/18" />

      {/* Subtle pastel bokeh light orbs */}
      <div className="sekai-bokeh-orb absolute left-[10%] top-[14%] size-48 rounded-full bg-white/20 blur-2xl" />
      <div className="sekai-bokeh-orb absolute right-[18%] top-[18%] size-56 rounded-full bg-[#47C4EE]/12 blur-3xl" />
      <div className="sekai-bokeh-orb absolute bottom-[14%] left-[20%] size-52 rounded-full bg-[#F25F8B]/10 blur-3xl" />
      <div className="sekai-bokeh-orb absolute bottom-[22%] right-[28%] size-36 rounded-full bg-white/20 blur-2xl" />
    </div>
  );
}
