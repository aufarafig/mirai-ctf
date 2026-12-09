"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import TransitionLink from "@/components/transition/TransitionLink";
import {
  ArrowLeft,
  Check,
  Copy,
  Cpu,
  Crown,
  Download,
  FileArchive,
  Globe,
  HardDrive,
  Info,
  KeyRound,
  Search,
  Send,
  Sparkles,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import {
  CHALLENGES,
  Challenge,
  ChallengeCategory,
  DIFFICULTY_META,
} from "@/src/data/mockData";
import SekaiBackground from "../components/sekai/SekaiBackground";
import BurgerNavigation from "../components/BurgerNavigation";
import Phone from "../components/phone";
import MiraiAIWidget from "../components/sekai/MiraiAIWidget";

const CATEGORIES: {
  id: ChallengeCategory;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "All", label: "All" },
  { id: "Web", label: "Web", icon: Globe },
  { id: "Crypto", label: "Crypto", icon: KeyRound },
  { id: "Pwn", label: "Pwn", icon: Terminal },
  { id: "Rev", label: "Rev", icon: Cpu },
  { id: "Forensics", label: "Forensics", icon: HardDrive },
  { id: "Misc", label: "Misc", icon: Wrench },
];

const RANK_CROWN_COLORS: Record<number, string> = {
  1: "#F59E0B",
  2: "#94A3B8",
  3: "#D97706",
};

const TAG_BADGE_COLORS = [
  "bg-[#0F766E]/90 text-[#CCFBF1] border-[#14B8A6]/60",
  "bg-[#BE123C]/90 text-[#FFE4E6] border-[#FB7185]/60",
  "bg-[#1D4ED8]/90 text-[#DBEAFE] border-[#60A5FA]/60",
];

export default function ChallengesPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<ChallengeCategory>("All");
  const [selectedId, setSelectedId] = useState<string>(CHALLENGES[0].id);
  const [activeTab, setActiveTab] = useState<"details" | "solves">("details");
  const [flagInput, setFlagInput] = useState("");
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const c of CHALLENGES) {
      if (c.initialSolved) initial[c.id] = true;
    }
    return initial;
  });
  const [flagFeedback, setFlagFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [copiedConnection, setCopiedConnection] = useState(false);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [aiSignal, setAiSignal] = useState(0);
  const [aiPendingPrompt, setAiPendingPrompt] = useState<string | undefined>(
    undefined
  );

  const pageRef = useRef<HTMLDivElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);
  const flagFormRef = useRef<HTMLFormElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  const visibleChallenges = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHALLENGES.filter((c) => {
      const matchesCat =
        activeCategory === "All" || c.category === activeCategory;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.author.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, query]);

  const selectedChallenge: Challenge =
    CHALLENGES.find((c) => c.id === selectedId) ?? CHALLENGES[0];
  const diffMeta = DIFFICULTY_META[selectedChallenge.difficulty];
  const isSolved = Boolean(solvedIds[selectedChallenge.id]);
  const totalSolvedCount = Object.values(solvedIds).filter(Boolean).length;

  useEffect(() => {
    if (!tabContentRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        tabContentRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.25, ease: "power3.out" }
      );
    }, tabContentRef);
    return () => ctx.revert();
  }, [activeTab, selectedId]);

  useEffect(() => {
    if (!mobileDrawerOpen || !mobileDrawerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mobileDrawerRef.current,
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.32, ease: "power3.out" }
      );
    }, mobileDrawerRef);
    return () => ctx.revert();
  }, [mobileDrawerOpen]);

  const handleSelectChallenge = (id: string) => {
    setSelectedId(id);
    setActiveTab("details");
    setFlagInput("");
    setFlagFeedback(null);
    setCopiedConnection(false);
    setMobileDrawerOpen(true);
  };

  const handleCopyConnection = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in mock UI
    }
    setCopiedConnection(true);
    setTimeout(() => setCopiedConnection(false), 1800);
  };

  const handleDownloadAttachment = (filename: string) => {
    setDownloadToast(`Downloading ${filename}...`);
    setTimeout(() => setDownloadToast(null), 2200);
  };

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitted = flagInput.trim();
    if (!submitted) return;

    if (
      submitted === selectedChallenge.flag ||
      submitted.toLowerCase() === "mirai{demo}"
    ) {
      setSolvedIds((prev) => ({ ...prev, [selectedChallenge.id]: true }));
      setFlagFeedback({
        type: "success",
        text: `Flag accepted! +${selectedChallenge.points} PTS awarded.`,
      });
      if (flagFormRef.current) {
        gsap.fromTo(
          flagFormRef.current,
          { scale: 0.98 },
          { scale: 1, duration: 0.35, ease: "back.out(1.7)" }
        );
      }
    } else {
      setFlagFeedback({
        type: "error",
        text: "Incorrect flag. Check your payload or ask Mirai AI for a hint!",
      });
      if (flagFormRef.current) {
        gsap.fromTo(
          flagFormRef.current,
          { x: 0 },
          {
            x: 8,
            duration: 0.06,
            repeat: 5,
            yoyo: true,
            ease: "power2.inOut",
            onComplete: () => {
              gsap.set(flagFormRef.current, { x: 0 });
            },
          }
        );
      }
    }
  };

  const handleAskAIHint = () => {
    setAiPendingPrompt("Beri hint ringan");
    setAiSignal((prev) => prev + 1);
  };

  const renderTabletContent = () => (
    <div className="flex h-full lg:h-[calc(100vh-150px)] flex-col justify-between overflow-hidden text-white">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="sekai-display truncate text-3xl font-extrabold tracking-tight sm:text-4xl">
            {selectedChallenge.title}
          </h1>
          <p className="mt-1 text-base font-semibold text-white/90 sm:text-lg">
            {selectedChallenge.category}
          </p>
          <p className="text-sm font-medium text-white/80 sm:text-base">
            Author: <span className="font-bold text-white">{selectedChallenge.author}</span>
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {selectedChallenge.tags.map((tag, i) => (
              <span
                key={tag}
                className={`rounded-md border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
                  TAG_BADGE_COLORS[i % TAG_BADGE_COLORS.length]
                }`}
              >
                {tag}
              </span>
            ))}
            {isSolved && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#2ECC71]/50 bg-[#2ECC71]/25 px-2.5 py-0.5 text-xs font-extrabold uppercase text-[#86EFAC]">
                <Check className="size-3.5" /> Solved
              </span>
            )}
            <button
              type="button"
              onClick={handleAskAIHint}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#47C4EE]/50 bg-[#47C4EE]/20 px-3 py-1 text-xs font-extrabold text-[#BAE6FD] transition hover:scale-[1.03] hover:bg-[#47C4EE]/30 active:scale-95"
            >
              <Sparkles className="size-3.5 text-[#47C4EE]" />
              Ask Mirai AI
            </button>
          </div>
        </div>

        {/* Circular Points + Difficulty */}
        <div className="flex shrink-0 flex-col items-center">
          <div
            style={{
              backgroundColor: diffMeta.color,
              borderColor: diffMeta.ring,
            }}
            className="flex size-[76px] items-center justify-center rounded-full border-4 text-3xl font-black tabular-nums text-[#262940] shadow-md"
          >
            {selectedChallenge.points}
          </div>
          <span
            style={{ color: diffMeta.ring }}
            className="mt-1.5 text-sm font-extrabold uppercase tracking-widest sm:text-base"
          >
            {diffMeta.label}
          </span>
        </div>
      </header>

      {/* Tabs attached directly to outlined box */}
      <div className="mt-4 flex items-end gap-1.5">
        {(
          [
            { id: "details", label: "Details" },
            { id: "solves", label: `Solves (${selectedChallenge.solvesCount})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-t-lg px-4 py-2 text-sm font-bold transition ${
                active
                  ? "bg-white/25 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Content */}
      <div
        ref={tabContentRef}
        className="sekai-scrollbar flex-1 space-y-3.5 overflow-y-auto pr-1"
      >
        {activeTab === "details" ? (
          <>
            {/* Description + Note + Connection */}
            <section className="rounded-b-xl rounded-tr-xl border border-white/25 bg-[#5E6186]/40 p-4 sm:p-5">
              <h2 className="mb-2 text-sm font-bold text-white/95">
                Description
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-white/90 sm:text-[15px]">
                {selectedChallenge.description}
              </p>

              {/* Subtle Info Note callout */}
              <div className="mt-3.5 rounded-lg border-l-4 border-[#38BDF8] bg-[#484B70]/70 px-3.5 py-2.5 text-sm text-white/85">
                <div className="mb-0.5 flex items-center gap-1.5 font-bold text-[#7DD3FC]">
                  <Info className="size-4" />
                  Note
                </div>
                <p>
                  Submit flags in <code className="font-mono text-[#BAE6FD]">mirai&#123;...&#125;</code> format. Need a nudge? Click Ask Mirai AI above.
                </p>
              </div>

              {/* Connection */}
              {selectedChallenge.connection && (
                <div className="mt-3.5 rounded-lg border border-white/20 bg-[#52557A]/60 p-3">
                  <p className="mb-1 text-xs font-semibold text-white/75">
                    Connection
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <code className="truncate font-mono text-sm text-[#7DD3FC] underline underline-offset-2">
                      {selectedChallenge.connection}
                    </code>
                    <button
                      type="button"
                      aria-label="Copy connection"
                      onClick={() =>
                        handleCopyConnection(selectedChallenge.connection!)
                      }
                      className="inline-flex shrink-0 items-center gap-1 rounded bg-white/10 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-white/20"
                    >
                      {copiedConnection ? (
                        <>
                          <Check className="size-3.5 text-[#2ECC71]" />
                          Copied
                        </>
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Attachments */}
            {selectedChallenge.attachments.length > 0 && (
              <section className="rounded-xl border border-white/25 bg-[#5E6186]/40 p-4 sm:p-5">
                <div className="mb-2.5 flex items-center justify-between text-sm">
                  <h2 className="font-bold text-white/95">Attachments</h2>
                  <span className="text-xs text-white/75">
                    {downloadToast ||
                      `${selectedChallenge.attachments.length} file(s)`}
                  </span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {selectedChallenge.attachments.map((att) => (
                    <button
                      key={att.name}
                      type="button"
                      onClick={() => handleDownloadAttachment(att.name)}
                      className="flex items-center justify-between gap-2.5 rounded-lg border border-white/15 bg-[#4D5073]/80 px-3.5 py-2.5 text-left transition hover:bg-[#4D5073] active:scale-[0.98]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <FileArchive className="size-5 shrink-0 text-white/85" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-white">
                            {att.name}
                          </p>
                          <p className="text-xs text-white/70">{att.size}</p>
                        </div>
                      </div>
                      <Download className="size-4 shrink-0 text-white/75" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Flag Submission */}
            <form
              ref={flagFormRef}
              onSubmit={handleFlagSubmit}
              className="rounded-xl border border-white/25 bg-[#5E6186]/40 p-3.5"
            >
              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={flagInput}
                  onChange={(e) => setFlagInput(e.target.value)}
                  placeholder="mirai{your_flag_here}"
                  aria-label="Submit flag"
                  className="min-w-0 flex-1 rounded-lg bg-white px-3.5 py-2.5 font-mono text-sm font-bold text-[#2E3148] outline-none ring-2 ring-transparent focus:ring-[#47C4EE]"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#47C4EE] px-5 py-2.5 text-sm font-black uppercase tracking-wider text-[#1B2138] shadow transition hover:scale-[1.03] hover:bg-[#38BDF8] active:scale-95"
                >
                  <Send className="size-4" />
                  Submit
                </button>
              </div>
              {flagFeedback && (
                <p
                  aria-live="polite"
                  className={`mt-2 text-sm font-bold ${
                    flagFeedback.type === "success"
                      ? "text-[#86EFAC]"
                      : "text-[#FDA4AF]"
                  }`}
                >
                  {flagFeedback.text}
                </p>
              )}
            </form>
          </>
        ) : (
          <section className="space-y-2.5 rounded-b-xl rounded-tr-xl border border-white/25 bg-[#5E6186]/40 p-4">
            {selectedChallenge.solvers.map((solver) => {
              const crownColor = RANK_CROWN_COLORS[solver.rank];
              return (
                <div
                  key={solver.rank}
                  className="flex items-center justify-between rounded-lg bg-[#4D5073]/80 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    {crownColor ? (
                      <Crown
                        style={{ color: crownColor }}
                        className="size-5 shrink-0"
                      />
                    ) : (
                      <span className="w-6 text-center text-sm font-black tabular-nums text-white/75">
                        #{solver.rank}
                      </span>
                    )}
                    <span className="text-sm font-bold text-white sm:text-base">
                      {solver.username}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#7DD3FC]">
                    +{solver.solvedAt}
                  </span>
                </div>
              );
            })}
          </section>
        )}
      </div>

      {/* Bottom First-Blood / Solves Ticker */}
      <div className="mt-3 pt-1">
        <div className="sekai-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {selectedChallenge.solvers.map((solver) => {
            const crownColor = RANK_CROWN_COLORS[solver.rank];
            return (
              <div
                key={solver.rank}
                className="flex shrink-0 items-center gap-3 rounded-xl bg-white px-4 py-2.5 text-[#2E3148] shadow-sm"
              >
                {crownColor ? (
                  <Crown
                    style={{ color: crownColor }}
                    className="size-6 fill-current"
                  />
                ) : (
                  <span className="text-sm font-black text-[#0F766E]">
                    {solver.rank}th
                  </span>
                )}
                <div className="leading-tight">
                  <p className="text-sm font-extrabold">{solver.username}</p>
                  <p className="font-mono text-xs font-semibold text-[#64748B]">
                    +{solver.solvedAt}
                  </p>
                </div>
                <span className="flex size-7 items-center justify-center rounded-md bg-[#363A54] text-[10px] font-black text-white">
                  {solver.username.slice(0, 2).toUpperCase()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div
      ref={pageRef}
      className="sekai-font relative flex min-h-screen w-full flex-col text-white lg:h-screen lg:overflow-hidden"
    >
      <SekaiBackground />
      <BurgerNavigation />

      <div className="flex w-full flex-1 flex-col gap-5 px-5 pb-20 pt-5 lg:min-h-0 lg:flex-row lg:gap-8 lg:px-7 lg:pb-0 lg:pt-6">
        {/* LEFT COLUMN */}
        <section className="flex min-h-0 flex-1 flex-col lg:w-[43%] lg:flex-none lg:pb-6">
          {/* Top Row: Back + Search */}
          <div className="flex items-center gap-4 pr-24 lg:pr-0">
            <TransitionLink
              href="/"
              aria-label="Back to home"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-[#3E3D6E] shadow-md transition-transform hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="size-6 stroke-[2.5]" />
            </TransitionLink>

            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl bg-white/95 px-4 text-[#2E3148] shadow-md"
            >
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by challenge title or author..."
                aria-label="Search challenges"
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-[#8B90A8] sm:text-base"
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="rounded-full p-0.5 text-[#64748B] hover:bg-slate-100"
                >
                  <X className="size-4" />
                </button>
              ) : (
                <Search className="size-5 shrink-0 text-[#64748B]" />
              )}
            </form>
          </div>

          {/* Solved Counter */}
          <div className="mt-2.5 flex justify-end pr-2">
            <span className="text-sm font-bold text-white/95 drop-shadow-[0_1px_2px_rgba(30,32,60,0.6)]">
              {totalSolvedCount} / {CHALLENGES.length}
            </span>
          </div>

          {/* Vertical Category Pill + Transparent Hairline Challenge List */}
          <div className="mt-3 flex min-h-0 flex-1 gap-4 sm:gap-5">
            <nav
              aria-label="Challenge categories"
              className="my-auto flex h-fit w-14 shrink-0 flex-col items-center gap-2.5 rounded-full border border-white/35 bg-[#686B92]/60 py-4 shadow-lg backdrop-blur-md"
            >
              <span className="text-xs text-white/60">▲</span>
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                const Icon = cat.icon;
                return (
                  <div key={cat.id} className="group relative">
                    <button
                      type="button"
                      aria-label={cat.label}
                      aria-pressed={active}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`flex size-10 items-center justify-center rounded-full text-base font-extrabold transition-all hover:scale-105 active:scale-95 ${
                        active
                          ? "bg-white/30 text-white shadow-inner"
                          : "text-white/80 hover:bg-white/15 hover:text-white"
                      }`}
                    >
                      {Icon ? <Icon className="size-5.5" /> : "All"}
                    </button>
                    <span className="pointer-events-none absolute left-full top-1/2 z-30 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-[#2E3148] px-3 py-1 text-xs font-bold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                      {cat.label}
                    </span>
                  </div>
                );
              })}
              <span className="text-xs text-white/60">▼</span>
            </nav>

            {/* Challenge List */}
            <div className="sekai-scrollbar min-h-0 flex-1 overflow-y-auto pr-1">
              {visibleChallenges.length > 0 ? (
                visibleChallenges.map((challenge) => {
                  const selected = selectedChallenge.id === challenge.id;
                  const meta = DIFFICULTY_META[challenge.difficulty];
                  const rowSolved = Boolean(solvedIds[challenge.id]);

                  return (
                    <button
                      key={challenge.id}
                      type="button"
                      data-animate="card"
                      onClick={() => handleSelectChallenge(challenge.id)}
                      aria-pressed={selected}
                      className={`challenge-row-item relative flex w-full items-center gap-5 text-left transition-all duration-200 ${
                        selected
                          ? "my-2.5 rounded-2xl bg-white/88 px-6 py-6 text-[#2E3148] shadow-[0_12px_32px_rgba(36,38,66,0.2)] backdrop-blur-md"
                          : "border-b border-white/45 bg-transparent px-4 py-5 text-white hover:bg-white/12"
                      }`}
                    >
                      {/* Points Circle */}
                      <div
                        style={{ backgroundColor: meta.color }}
                        className={`flex shrink-0 flex-col items-center justify-center rounded-full font-black tabular-nums text-[#1E2438] shadow-sm ${
                          selected ? "size-[68px]" : "size-15"
                        }`}
                      >
                        {selected && (
                          <span className="text-[11px] font-extrabold leading-none opacity-80">
                            Points
                          </span>
                        )}
                        <span className="text-2xl leading-tight">
                          {challenge.points}
                        </span>
                      </div>

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`truncate font-extrabold ${
                              selected
                                ? "text-2xl leading-tight text-[#2E3148] sm:text-[26px]"
                                : "text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(30,32,60,0.55)] sm:text-2xl"
                            }`}
                          >
                            {challenge.title}
                          </span>
                          {rowSolved && (
                            <Check
                              className={`size-5 shrink-0 ${
                                selected ? "text-[#16A34A]" : "text-[#86EFAC]"
                              }`}
                            />
                          )}
                        </div>

                        <p
                          className={`font-medium ${
                            selected
                              ? "text-base text-[#475569] sm:text-lg"
                              : "text-sm text-white/90 drop-shadow-[0_1px_2px_rgba(30,32,60,0.5)] sm:text-base"
                          }`}
                        >
                          {challenge.category}
                        </p>

                        {selected && (
                          <p className="text-sm font-medium text-[#475569] sm:text-base">
                            Author: {challenge.author}
                          </p>
                        )}

                        <div className="mt-2 flex items-center gap-1.5">
                          {[1, 2, 3, 4].map((pip) => (
                            <span
                              key={pip}
                              style={{
                                backgroundColor:
                                  pip <= meta.pips
                                    ? "#363A54"
                                    : selected
                                    ? "#CBD5E1"
                                    : "rgba(255,255,255,0.28)",
                              }}
                              className={`${
                                selected ? "size-4" : "size-3.5"
                              } rotate-45 rounded-[3px]`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Bottom-right Tag Pills */}
                      <div className="flex shrink-0 flex-wrap justify-end gap-1.5 self-end">
                        {challenge.tags
                          .slice(0, selected ? 2 : 1)
                          .map((tag, i) => (
                            <span
                              key={tag}
                              className={`rounded-md border px-3 py-1 text-xs font-bold ${
                                selected
                                  ? TAG_BADGE_COLORS[i % TAG_BADGE_COLORS.length]
                                  : "border-white/30 bg-[#3B3E5B]/85 text-white"
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="rounded-2xl bg-[#4A4E6E]/60 p-8 text-center text-base font-semibold text-white/90 backdrop-blur-md">
                  No challenges match your search or category filter.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Homepage Phone Component (Desktop) */}
        <section
          data-animate="detail-panel"
          className="hidden lg:block lg:w-[57%] lg:flex-none lg:h-screen lg:rotate-3 lg:mt-8 lg:-mr-6"
        >
          <Phone>{renderTabletContent()}</Phone>
        </section>
      </div>

      {/* MOBILE DRAWER (< 1024px) */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#2C2F47]/60 p-2.5 backdrop-blur-sm lg:hidden">
          <div
            ref={mobileDrawerRef}
            className="flex h-full flex-col overflow-y-auto"
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#2E3148] shadow-md"
              >
                <ArrowLeft className="size-4" />
                Back to List
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <Phone>{renderTabletContent()}</Phone>
            </div>
          </div>
        </div>
      )}

      <MiraiAIWidget
        contextLabel={selectedChallenge.title}
        contextCategory={selectedChallenge.category}
        contextHint={selectedChallenge.aiHint}
        openSignal={aiSignal}
        pendingPrompt={aiPendingPrompt}
      />
    </div>
  );
}
