import React from "react";

interface TiltedTabletFrameProps {
  children: React.ReactNode;
  tiltClassName?: string;
  className?: string;
  screenClassName?: string;
}

export default function TiltedTabletFrame({
  children,
  tiltClassName = "lg:rotate-[3deg]",
  className = "",
  screenClassName = "",
}: TiltedTabletFrameProps) {
  return (
    <div
      className={`relative w-full transition-transform duration-500 rotate-0 ${tiltClassName} ${className}`}
    >
      {/* Outer lavender-indigo rim */}
      <div className="relative flex h-full w-full flex-col rounded-[34px] bg-[#5D5D8D] p-1.5 shadow-[0_24px_60px_rgba(28,30,58,0.45)] sm:rounded-[44px] sm:p-2">
        {/* Dark indigo inner bezel border */}
        <div className="relative flex h-full w-full flex-col rounded-[30px] bg-[#3E3D6E] p-2.5 sm:rounded-[38px] sm:p-3.5">
          {/* Inner screen surface */}
          <div
            className={`relative flex-1 overflow-hidden rounded-[22px] border border-white/10 bg-[#6B6E94] sm:rounded-[28px] ${screenClassName}`}
          >
            {/* Flush top speaker notch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 z-20 h-4 w-[28%] -translate-x-1/2 rounded-b-xl bg-[#3E3D6E] sm:h-5"
            />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
