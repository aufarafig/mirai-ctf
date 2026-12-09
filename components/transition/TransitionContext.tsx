"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import TransitionOverlay from "./TransitionOverlay";

export interface RouteTheme {
  dominant: string;
  label: string;
  sublabel: string;
  accentText: string;
}

const ROUTE_THEMES: Record<string, RouteTheme> = {
  "/courses": {
    dominant: "#9B72FF",
    label: "COURSES",
    sublabel: "LEARNING HUB",
    accentText: "#FFFFFF",
  },
  "/challenges": {
    dominant: "#F06E78",
    label: "CHALLENGES",
    sublabel: "CTF ARENA",
    accentText: "#FFFFFF",
  },
  "/scoreboard": {
    dominant: "#E5C453",
    label: "SCOREBOARD",
    sublabel: "RANKINGS",
    accentText: "#1E2038",
  },
  "/rules": {
    dominant: "#38BDF8",
    label: "RULES",
    sublabel: "GUIDELINES",
    accentText: "#FFFFFF",
  },
  "/info": {
    dominant: "#38BDF8",
    label: "RULES & INFO",
    sublabel: "GUIDELINES",
    accentText: "#FFFFFF",
  },
  "/login": {
    dominant: "#38BDF8",
    label: "ACCESS",
    sublabel: "PLAYER TERMINAL",
    accentText: "#FFFFFF",
  },
  "/Auth": {
    dominant: "#38BDF8",
    label: "ACCESS",
    sublabel: "PLAYER TERMINAL",
    accentText: "#FFFFFF",
  },
  "/": {
    dominant: "#38BDF8",
    label: "MIRAI CTF",
    sublabel: "MAIN STAGE",
    accentText: "#FFFFFF",
  },
};

export function resolveRouteTheme(href: string): RouteTheme {
  const cleanPath = href.split("?")[0].split("#")[0] || "/";
  if (cleanPath === "/") return ROUTE_THEMES["/"];
  const matchedKey = Object.keys(ROUTE_THEMES).find(
    (key) => key !== "/" && cleanPath.startsWith(key)
  );
  return matchedKey ? ROUTE_THEMES[matchedKey] : ROUTE_THEMES["/"];
}

interface TransitionContextValue {
  navigateTo: (href: string) => void;
  animatePageIn: () => void;
  isCoveredRef: React.MutableRefObject<boolean>;
  activeTheme: RouteTheme;
  overlayRef: React.RefObject<HTMLDivElement | null>;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function TransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const isTransitioningRef = useRef(false);
  const isCoveredRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const failsafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPathnameRef = useRef<string>(pathname);

  const [activeTheme, setActiveTheme] = useState<RouteTheme>(() =>
    resolveRouteTheme(pathname || "/")
  );

  const clearFailsafe = useCallback(() => {
    if (failsafeTimerRef.current) {
      clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const forceResetOverlay = useCallback(() => {
    clearFailsafe();
    timelineRef.current?.kill();
    const overlay = overlayRef.current;
    if (overlay) {
      gsap.set(overlay, { autoAlpha: 0, pointerEvents: "none" });
    }
    isCoveredRef.current = false;
    isTransitioningRef.current = false;
  }, [clearFailsafe]);

  const animatePageIn = useCallback(() => {
    clearFailsafe();
    const overlay = overlayRef.current;

    if (!isCoveredRef.current || !overlay) {
      forceResetOverlay();
      return;
    }

    timelineRef.current?.kill();

    const layers = overlay.querySelectorAll<HTMLElement>(".sekai-shutter-layer");
    const shards = overlay.querySelectorAll<HTMLElement>(".sekai-shutter-shard");
    const lines = overlay.querySelectorAll<HTMLElement>(".sekai-shutter-line");
    const typo = overlay.querySelector<HTMLElement>(".sekai-shutter-typo");

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { autoAlpha: 0, pointerEvents: "none" });
        isCoveredRef.current = false;
        isTransitioningRef.current = false;
      },
    });
    timelineRef.current = tl;

    tl.to(typo, {
      scale: 0.9,
      x: 24,
      opacity: 0,
      duration: 0.12,
      ease: "power2.in",
    })
      .to(
        lines,
        {
          scaleX: 0,
          opacity: 0,
          duration: 0.12,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        shards,
        {
          scale: 0,
          opacity: 0,
          duration: 0.12,
          stagger: 0.015,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        layers,
        {
          xPercent: 125,
          duration: 0.6,
          stagger: 0.06,
          ease: "power3.inOut",
        },
        "-=0.04"
      );
  }, [clearFailsafe, forceResetOverlay]);

  // Automatically trigger animatePageIn whenever pathname changes (including browser Back/Forward)
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setActiveTheme(resolveRouteTheme(pathname || "/"));
      animatePageIn();
    }
  }, [pathname, animatePageIn]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearFailsafe();
      timelineRef.current?.kill();
    };
  }, [clearFailsafe]);

  const navigateTo = useCallback(
    (href: string) => {
      const targetPath = href.split("?")[0].split("#")[0] || "/";
      if (targetPath === pathname || isTransitioningRef.current) return;

      isTransitioningRef.current = true;
      setActiveTheme(resolveRouteTheme(href));

      const overlay = overlayRef.current;
      if (!overlay) {
        router.push(href);
        return;
      }

      clearFailsafe();
      // 2.4s failsafe: never allow the shutter to stay locked if a route is slow or fails
      failsafeTimerRef.current = setTimeout(() => {
        if (isCoveredRef.current) {
          animatePageIn();
        } else {
          forceResetOverlay();
        }
      }, 2400);

      timelineRef.current?.kill();

      const layers = overlay.querySelectorAll<HTMLElement>(
        ".sekai-shutter-layer"
      );
      const shards = overlay.querySelectorAll<HTMLElement>(
        ".sekai-shutter-shard"
      );
      const lines = overlay.querySelectorAll<HTMLElement>(
        ".sekai-shutter-line"
      );
      const typo = overlay.querySelector<HTMLElement>(".sekai-shutter-typo");

      const tl = gsap.timeline({
        onComplete: () => {
          isCoveredRef.current = true;
          router.push(href);
        },
      });
      timelineRef.current = tl;

      tl.set(overlay, { autoAlpha: 1, pointerEvents: "none" })
        .set(layers, { xPercent: -125 })
        .set(shards, { scale: 0, opacity: 0, rotation: -25 })
        .set(lines, { scaleX: 0, opacity: 0 })
        .set(typo, { scale: 0.88, x: -24, opacity: 0 })
        .to(layers, {
          xPercent: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.inOut",
        })
        .to(
          lines,
          {
            scaleX: 1,
            opacity: 0.85,
            duration: 0.2,
            ease: "power3.out",
          },
          "-=0.22"
        )
        .to(
          typo,
          {
            scale: 1,
            x: 0,
            opacity: 1,
            duration: 0.2,
            ease: "back.out(1.7)",
          },
          "-=0.2"
        )
        .to(
          shards,
          {
            scale: 1,
            opacity: 1,
            rotation: 0,
            duration: 0.2,
            stagger: 0.025,
            ease: "back.out(1.8)",
          },
          "<"
        )
        // 0.35s hold when fully covered so route typography is clearly legible
        .to({}, { duration: 0.35 });
    },
    [animatePageIn, clearFailsafe, forceResetOverlay, pathname, router]
  );

  return (
    <TransitionContext.Provider
      value={{
        navigateTo,
        animatePageIn,
        isCoveredRef,
        activeTheme,
        overlayRef,
      }}
    >
      {children}
      <TransitionOverlay overlayRef={overlayRef} activeTheme={activeTheme} />
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error(
      "usePageTransition must be used inside a TransitionProvider"
    );
  }
  return ctx;
}
