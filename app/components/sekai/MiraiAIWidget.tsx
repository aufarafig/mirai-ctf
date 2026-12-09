"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import {
  AlertTriangle,
  Headphones,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { getMockAIResponse } from "@/src/data/mockData";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "guardrail";
  text: string;
}

interface MiraiAIWidgetProps {
  contextLabel?: string;
  contextCategory?: string;
  contextHint?: string;
  openSignal?: number;
  pendingPrompt?: string;
}

const DIALOGUE_CHOICES = [
  { label: "Jelaskan konsep", prompt: "Jelaskan konsep ini" },
  { label: "Hint tanpa spoiler", prompt: "Beri hint ringan" },
  { label: "Langkah analisis", prompt: "Cara mulai analisis?" },
];

function renderFormattedInline(segment: string, isUser: boolean) {
  const parts = segment.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-extrabold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${
            isUser
              ? "bg-white/20 text-white"
              : "bg-slate-100 text-[#2E3148]"
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedText(text: string, isUser: boolean) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1">
      {lines.map((line, idx) => {
        if (!line.trim()) {
          return <div key={idx} className="h-1" />;
        }
        return (
          <p key={idx} className="leading-relaxed">
            {renderFormattedInline(line, isUser)}
          </p>
        );
      })}
    </div>
  );
}

export default function MiraiAIWidget({
  contextLabel = "Cybersecurity Practice",
  contextCategory,
  contextHint,
  openSignal = 0,
  pendingPrompt,
}: MiraiAIWidgetProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Halo! Aku **Mirai-chan**, navigator taktis CTF kamu. Pilih opsi dialog di bawah atau tanya langsung seputar stage ini!",
    },
  ]);

  const panelRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const lastSignalRef = useRef(0);
  const isClosingRef = useRef(false);

  // Route-adaptive accent color
  const accentColor = pathname.startsWith("/courses")
    ? "#9B72FF"
    : pathname.startsWith("/challenges")
    ? "#0EA5E9"
    : "#38BDF8";

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const response = getMockAIResponse(trimmed, {
        title: contextLabel,
        category: contextCategory,
        hint: contextHint,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: response.isBlocked ? "guardrail" : "assistant",
          text: response.text,
        },
      ]);
      setIsTyping(false);
    }, 360);
  };

  const handleClose = useCallback(() => {
    if (!panelRef.current || isClosingRef.current) {
      setIsOpen(false);
      return;
    }
    isClosingRef.current = true;
    gsap.to(panelRef.current, {
      scale: 0.92,
      y: 20,
      opacity: 0,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => {
        isClosingRef.current = false;
        setIsOpen(false);
      },
    });
  }, []);

  useEffect(() => {
    if (openSignal > 0 && openSignal !== lastSignalRef.current) {
      lastSignalRef.current = openSignal;
      const timer = setTimeout(() => {
        setIsOpen(true);
        if (pendingPrompt) {
          sendPrompt(pendingPrompt);
        }
      }, 0);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal, pendingPrompt]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleClose, isOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen || !panelRef.current) return;
    isClosingRef.current = false;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelRef.current,
        { scale: 0.92, y: 20, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.3, ease: "back.out(1.4)" }
      );
    }, panelRef);
    return () => ctx.revert();
  }, [isOpen]);

  const handleFabHover = (hovering: boolean) => {
    if (!fabRef.current) return;
    gsap.to(fabRef.current, {
      scale: hovering ? 1.06 : 1,
      duration: 0.22,
      ease: "back.out(1.7)",
    });
  };

  const latestAssistantId = [...messages]
    .reverse()
    .find((m) => m.role === "assistant")?.id;

  return (
    <div className="sekai-font">
      {/* Circular Launcher Button (Closed State) */}
      {!isOpen && (
        <button
          ref={fabRef}
          type="button"
          aria-label="Open Mirai-chan Stage Navigator"
          onClick={() => setIsOpen(true)}
          onMouseEnter={() => handleFabHover(true)}
          onMouseLeave={() => handleFabHover(false)}
          style={{ backgroundColor: accentColor }}
          className="group fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-white text-white shadow-[0_10px_24px_rgba(38,40,66,0.35)] active:scale-95"
        >
          <Headphones className="size-6 stroke-[2.3]" />
          <span
            title="Online"
            className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-400"
          />
          <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-[#2E3148] px-2.5 py-1 text-xs font-extrabold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
            Mirai-chan
          </span>
        </button>
      )}

      {/* Upright "Stage Navigator Comms" Dialogue Frame (Open State) */}
      {isOpen && (
        <aside
          ref={panelRef}
          aria-label="Mirai-chan Stage Navigator"
          style={{ borderColor: accentColor }}
          className="fixed bottom-5 right-5 z-50 flex h-[520px] max-h-[80vh] w-[380px] max-w-[calc(100vw-2rem)] rotate-0 flex-col overflow-hidden rounded-2xl border-[3px] bg-white text-[#262948] shadow-[6px_6px_0_rgba(46,49,72,0.28)] will-change-transform"
        >
          {/* Ultra-subtle grid/dot texture (opacity: 0.04) */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(#2E3148 1px, transparent 1px)",
              backgroundSize: "12px 12px",
            }}
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
          />

          {/* Game Character Nameplate Header */}
          <header
            style={{ backgroundColor: accentColor }}
            className="relative z-10 flex shrink-0 items-center justify-between gap-2.5 px-3.5 py-2.5 text-white"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {/* Square White-Framed Avatar Emblem */}
              <div className="relative flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-white bg-[#2E3148] text-white shadow-sm">
                <Headphones className="size-5 stroke-[2.3]" />
                <Sparkles
                  style={{ color: accentColor }}
                  className="absolute bottom-0.5 right-0.5 size-3"
                />
                <span
                  title="ONLINE"
                  className="absolute -right-1 -top-1 size-2.5 rounded-full bg-[#2ECC71] ring-2 ring-white"
                />
              </div>

              <div className="min-w-0">
                {/* Skewed Character Nameplate */}
                <div className="inline-block -skew-x-[10deg] rounded bg-white px-2.5 py-0.5 shadow-xs">
                  <span
                    style={{ color: accentColor }}
                    className="sekai-display inline-block skew-x-[10deg] text-xs font-black italic uppercase tracking-wider"
                  >
                    MIRAI-CHAN
                  </span>
                </div>
                <p className="mt-1 truncate text-[10px] font-extrabold uppercase tracking-wider text-white/95">
                  STAGE: {contextLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Minimize Mirai-chan navigator"
              onClick={handleClose}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg border-2 border-white/85 bg-black/15 text-white transition hover:bg-black/25 active:scale-95"
            >
              <X className="size-4 stroke-[2.5]" />
            </button>
          </header>

          {/* Dialogue Log Area */}
          <div className="sekai-scrollbar relative z-10 flex-1 space-y-2.5 overflow-y-auto p-3.5">
            {messages.map((msg) => {
              if (msg.role === "guardrail") {
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl border-2 border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
                  >
                    <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-rose-600">
                      <AlertTriangle className="mr-1 inline size-3.5" />
                      SYSTEM GUARDRAIL
                    </span>
                    {renderFormattedText(msg.text, false)}
                  </div>
                );
              }

              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[84%] rounded-xl bg-[#5B5B8A] px-3.5 py-2.5 text-xs font-semibold text-white">
                      {renderFormattedText(msg.text, true)}
                    </div>
                  </div>
                );
              }

              const isLatest = msg.id === latestAssistantId;
              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="relative w-full rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#262948]">
                    <span
                      style={{ color: accentColor }}
                      className="mb-1 block text-[9px] font-black uppercase tracking-[0.2em]"
                    >
                      NAVIGATOR
                    </span>
                    {renderFormattedText(msg.text, false)}
                    {isLatest && (
                      <span
                        aria-hidden="true"
                        style={{ color: accentColor }}
                        className="absolute bottom-1.5 right-2.5 text-[10px] leading-none"
                      >
                        ▼
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5">
                  <span
                    style={{ backgroundColor: accentColor }}
                    className="size-1.5 animate-bounce rounded-full"
                  />
                  <span
                    style={{ backgroundColor: accentColor }}
                    className="size-1.5 animate-bounce rounded-full [animation-delay:120ms]"
                  />
                  <span
                    style={{ backgroundColor: accentColor }}
                    className="size-1.5 animate-bounce rounded-full [animation-delay:240ms]"
                  />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Dialogue Choice Buttons + Input Bar */}
          <div className="relative z-10 shrink-0 border-t border-slate-200 bg-slate-50/90 px-3.5 pb-3 pt-2.5">
            <div className="mb-2 grid grid-cols-3 gap-1.5">
              {DIALOGUE_CHOICES.map((choice) => (
                <button
                  key={choice.label}
                  type="button"
                  onClick={() => sendPrompt(choice.prompt)}
                  style={{ ["--choice-accent" as string]: accentColor }}
                  className="truncate rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-left text-[11px] font-semibold text-[#3B3F66] transition hover:border-[var(--choice-accent)] hover:text-[var(--choice-accent)] active:scale-95"
                >
                  ▸ {choice.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt(input);
              }}
              style={{ borderColor: inputFocused ? accentColor : undefined }}
              className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white py-1 pl-3 pr-1.5 transition-colors"
            >
              <input
                type="text"
                value={input}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tanya navigator tentang stage..."
                aria-label="Ask Mirai-chan"
                className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-[#262948] outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                aria-label="Send message"
                style={{ backgroundColor: accentColor }}
                className="flex size-8 shrink-0 -skew-x-[10deg] items-center justify-center rounded-lg text-white shadow-xs transition-transform hover:scale-105 active:scale-95"
              >
                <Send className="size-3.5 skew-x-[10deg]" />
              </button>
            </form>
          </div>
        </aside>
      )}
    </div>
  );
}
