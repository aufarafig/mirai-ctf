"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import TransitionLink from "@/components/transition/TransitionLink";
import { ArrowLeft, Crown, Search, X } from "lucide-react";
import {
  MATRIX_CATEGORY_COLORS,
  MATRIX_CHALLENGES,
  MatrixChallenge,
  SCOREBOARD_PLAYERS,
  SCOREBOARD_TIMESTAMPS,
} from "@/src/data/mockData";
import SekaiBackground from "../components/sekai/SekaiBackground";
import BurgerNavigation from "../components/BurgerNavigation";
import MiraiAIWidget from "../components/sekai/MiraiAIWidget";

const RANK_CROWN_COLORS: Record<number, string> = {
  1: "#F59E0B",
  2: "#94A3B8",
  3: "#D97706",
};

const CATEGORY_ORDER: MatrixChallenge["category"][] = [
  "Web",
  "Crypto",
  "Pwn",
  "Rev",
  "Misc",
];

export default function ScoreboardPage() {
  const [viewMode, setViewMode] = useState<"top10" | "all">("top10");
  const [query, setQuery] = useState("");
  const [highlightedPlayer, setHighlightedPlayer] = useState<string | null>(
    null
  );
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const pageRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<SVGSVGElement>(null);

  const top10Players = useMemo(() => SCOREBOARD_PLAYERS.slice(0, 10), []);

  const displayedPlayers = useMemo(() => {
    const base =
      viewMode === "top10" ? SCOREBOARD_PLAYERS.slice(0, 10) : SCOREBOARD_PLAYERS;
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        p.username.toLowerCase().includes(q) ||
        p.teamTag.toLowerCase().includes(q)
    );
  }, [query, viewMode]);

  const categoryGroups = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      color: MATRIX_CATEGORY_COLORS[cat],
      challenges: MATRIX_CHALLENGES.filter((c) => c.category === cat),
    })).filter((g) => g.challenges.length > 0);
  }, []);

  // Compact chart geometry inside unified top header
  const W = 440;
  const H = 128;
  const PAD_L = 12;
  const PAD_R = 12;
  const PAD_T = 10;
  const PAD_B = 18;
  const maxScore = 4200;

  const getX = (idx: number) =>
    PAD_L +
    (idx / (SCOREBOARD_TIMESTAMPS.length - 1)) * (W - PAD_L - PAD_R);

  const getY = (score: number) =>
    H - PAD_B - (score / maxScore) * (H - PAD_T - PAD_B);

  const buildPath = (scores: number[]) =>
    scores
      .map(
        (s, idx) =>
          `${idx === 0 ? "M" : "L"} ${getX(idx).toFixed(1)} ${getY(s).toFixed(1)}`
      )
      .join(" ");

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (chartRef.current) {
        const lines = chartRef.current.querySelectorAll<SVGPathElement>(
          ".score-line-path"
        );
        lines.forEach((line, idx) => {
          const len = line.getTotalLength();
          gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(line, {
            strokeDashoffset: 0,
            duration: 0.85,
            delay: 0.1 + idx * 0.035,
            ease: "power2.out",
          });
        });
      }
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={pageRef}
      className="sekai-font relative min-h-screen w-full pb-20 pt-4 text-[#2E3148] sm:pt-5"
    >
      <SekaiBackground />
      <BurgerNavigation />

      <div className="mx-auto flex w-full max-w-[1520px] flex-col gap-4 px-4 sm:px-6 lg:px-8">
        {/* Top Floating Control Bar */}
        <header
          data-animate="panel"
          className="scoreboard-panel flex flex-wrap items-center justify-between gap-3 pr-24 sm:pr-28"
        >
          <div className="flex items-center gap-3">
            <TransitionLink
              href="/"
              aria-label="Back to home"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#3E3D6E] shadow-md transition-transform hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="size-5 stroke-[2.5]" />
            </TransitionLink>

            <div className="flex items-center gap-1 rounded-xl bg-white/90 p-1 shadow-md backdrop-blur-md">
              <span className="px-2 text-[11px] font-bold text-[#64748B]">
                View:
              </span>
              {(
                [
                  { id: "top10", label: "Top 10" },
                  { id: "all", label: "All" },
                ] as const
              ).map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    className={`rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                      active
                        ? "bg-[#F25F8B] text-white shadow-sm"
                        : "text-[#4A4E6E] hover:bg-slate-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex h-10 w-56 items-center gap-2 rounded-xl bg-white/95 px-3 shadow-md sm:w-64"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find player/team..."
              aria-label="Find player or team"
              className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-[#2E3148] outline-none placeholder:text-[#8B90A8]"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="rounded-full p-0.5 text-[#64748B] hover:bg-slate-100"
              >
                <X className="size-3.5" />
              </button>
            ) : (
              <Search className="size-4 shrink-0 text-[#64748B]" />
            )}
          </form>
        </header>

        {/* Unified White/Frosted Scoreboard Card */}
        <section
          data-animate="panel"
          className="scoreboard-panel overflow-hidden rounded-2xl border border-white/80 bg-white/95 shadow-[0_20px_50px_rgba(24,26,48,0.22)] backdrop-blur-md"
        >
          <div className="sekai-scrollbar overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead>
                {/* Unified Top Header Band: Chart on Left | Slanted Challenge Headers + Category Banners on Right */}
                <tr className="border-b border-slate-200 bg-white">
                  <th
                    colSpan={4}
                    className="sticky left-0 z-20 w-[440px] min-w-[440px] border-r border-slate-200 bg-white p-3 align-bottom"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider text-[#4A4E6E]">
                        Top 10 Progression
                      </span>
                      {hoverIdx !== null ? (
                        <span className="rounded bg-[#4A4E6E] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                          {SCOREBOARD_TIMESTAMPS[hoverIdx]}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-[#94A3B8]">
                          Hover to inspect
                        </span>
                      )}
                    </div>

                    <svg
                      ref={chartRef}
                      viewBox={`0 0 ${W} ${H}`}
                      className="h-[118px] w-full select-none"
                      onMouseLeave={() => setHoverIdx(null)}
                    >
                      {[1000, 2000, 3000, 4000].map((val) => {
                        const y = getY(val);
                        return (
                          <line
                            key={val}
                            x1={PAD_L}
                            y1={y}
                            x2={W - PAD_R}
                            y2={y}
                            stroke="rgba(74,78,110,0.1)"
                            strokeDasharray="3 3"
                          />
                        );
                      })}

                      {SCOREBOARD_TIMESTAMPS.map((ts, idx) => (
                        <text
                          key={ts}
                          x={getX(idx)}
                          y={H - 4}
                          textAnchor="middle"
                          className="fill-[#94A3B8] font-mono text-[8px] font-bold"
                        >
                          {ts}
                        </text>
                      ))}

                      {hoverIdx !== null && (
                        <line
                          x1={getX(hoverIdx)}
                          y1={PAD_T}
                          x2={getX(hoverIdx)}
                          y2={H - PAD_B}
                          stroke="#F25F8B"
                          strokeWidth={1.2}
                          strokeDasharray="2 2"
                        />
                      )}

                      {top10Players.map((player) => {
                        const isDimmed =
                          highlightedPlayer !== null &&
                          highlightedPlayer !== player.username;
                        return (
                          <g key={player.username}>
                            <path
                              d={buildPath(player.scoreHistory)}
                              fill="none"
                              stroke={player.lineColor}
                              strokeWidth={
                                highlightedPlayer === player.username ? 2.8 : 1.7
                              }
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity={isDimmed ? 0.14 : 0.92}
                              className="score-line-path transition-opacity duration-200"
                            />
                            {hoverIdx !== null && (
                              <circle
                                cx={getX(hoverIdx)}
                                cy={getY(player.scoreHistory[hoverIdx])}
                                r={3}
                                fill={player.lineColor}
                                stroke="#fff"
                                strokeWidth={1}
                                opacity={isDimmed ? 0.15 : 1}
                              />
                            )}
                          </g>
                        );
                      })}

                      {SCOREBOARD_TIMESTAMPS.map((ts, idx) => {
                        const colWidth =
                          (W - PAD_L - PAD_R) / SCOREBOARD_TIMESTAMPS.length;
                        return (
                          <rect
                            key={ts}
                            x={getX(idx) - colWidth / 2}
                            y={PAD_T}
                            width={colWidth}
                            height={H - PAD_T - PAD_B}
                            fill="transparent"
                            onMouseEnter={() => setHoverIdx(idx)}
                          />
                        );
                      })}
                    </svg>
                  </th>

                  {/* Right Side: Slanted 45° Challenge Headers */}
                  {MATRIX_CHALLENGES.map((ch) => (
                    <th
                      key={ch.id}
                      className="relative h-[142px] w-10 border-l border-slate-100 p-0 align-bottom"
                    >
                      <div className="absolute bottom-2 left-1/2 origin-bottom-left -rotate-45 whitespace-nowrap text-[11px] font-bold text-[#363A54]">
                        {ch.shortName}
                      </div>
                    </th>
                  ))}
                </tr>

                {/* Category Banner Row directly above Matrix Columns */}
                <tr className="border-b border-slate-200 bg-[#F8FAFC]">
                  <th className="sticky left-0 z-20 w-14 bg-[#F8FAFC] px-2 py-1.5 text-center text-[10px] font-black uppercase tracking-wider text-[#64748B]">
                    Rank
                  </th>
                  <th className="sticky left-14 z-20 w-44 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-black uppercase tracking-wider text-[#64748B]">
                    Team
                  </th>
                  <th className="sticky left-[232px] z-20 w-24 bg-[#F8FAFC] px-2 py-1.5 text-right text-[10px] font-black uppercase tracking-wider text-[#64748B]">
                    Score
                  </th>
                  <th className="sticky left-[328px] z-20 w-28 border-r border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-center text-[10px] font-black uppercase tracking-wider text-[#64748B]">
                    Trend
                  </th>
                  {categoryGroups.map((group) => (
                    <th
                      key={group.category}
                      colSpan={group.challenges.length}
                      style={{ backgroundColor: group.color }}
                      className="border-l border-white/50 px-1.5 py-1 text-center text-[10px] font-black uppercase tracking-wider text-white"
                    >
                      {group.category}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {displayedPlayers.length > 0 ? (
                  displayedPlayers.map((player) => {
                    const crownColor = RANK_CROWN_COLORS[player.rank];
                    const sparkPoints = player.sparkline
                      .map(
                        (v, i) =>
                          `${(i / (player.sparkline.length - 1)) * 56},${
                            20 - (v / 100) * 16
                          }`
                      )
                      .join(" ");

                    return (
                      <tr
                        key={player.username}
                        onClick={() =>
                          setHighlightedPlayer((prev) =>
                            prev === player.username ? null : player.username
                          )
                        }
                        className={`group cursor-pointer transition-colors hover:bg-[#47C4EE]/10 ${
                          highlightedPlayer === player.username
                            ? "bg-[#47C4EE]/12"
                            : ""
                        }`}
                      >
                        {/* Rank */}
                        <td className="sticky left-0 z-10 bg-white/95 px-2 py-2 text-center group-hover:bg-[#EFF9FE]">
                          {crownColor ? (
                            <Crown
                              style={{ color: crownColor }}
                              className="mx-auto size-4.5 fill-current"
                            />
                          ) : (
                            <span className="font-mono text-xs font-black tabular-nums text-[#4A4E6E]">
                              #{player.rank}
                            </span>
                          )}
                        </td>

                        {/* Avatar + Username */}
                        <td className="sticky left-14 z-10 bg-white/95 px-2 py-2 group-hover:bg-[#EFF9FE]">
                          <div className="flex items-center gap-2">
                            <span
                              style={{ backgroundColor: player.avatarBg }}
                              className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-black text-white shadow-sm"
                            >
                              {player.avatarInitials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-extrabold text-[#2E3148]">
                                {player.username}
                              </p>
                              <p className="text-[10px] font-semibold text-[#64748B]">
                                [{player.teamTag}]
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Score */}
                        <td className="sticky left-[232px] z-10 bg-white/95 px-2 py-2 text-right group-hover:bg-[#EFF9FE]">
                          <p className="font-mono text-sm font-black tabular-nums text-[#E11D48]">
                            {player.totalScore.toLocaleString()}
                            <span className="ml-0.5 text-[10px] font-bold text-[#64748B]">
                              P
                            </span>
                          </p>
                          <p className="text-[10px] font-semibold text-[#64748B]">
                            {player.solvesCount} solves
                          </p>
                        </td>

                        {/* Sparkline */}
                        <td className="sticky left-[328px] z-10 border-r border-slate-200 bg-white/95 px-2 py-2 text-center group-hover:bg-[#EFF9FE]">
                          <svg
                            viewBox="0 0 56 22"
                            className="mx-auto h-5 w-14 overflow-visible"
                            aria-hidden="true"
                          >
                            <polyline
                              fill="none"
                              stroke={player.lineColor}
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={sparkPoints}
                            />
                          </svg>
                        </td>

                        {/* Matrix Cells */}
                        {MATRIX_CHALLENGES.map((ch) => {
                          const cell = player.challengeSolves[ch.id];
                          return (
                            <td
                              key={ch.id}
                              title={
                                cell?.status === "unsolved"
                                  ? `${ch.shortName}: Unsolved`
                                  : `${ch.shortName}: ${
                                      cell.status === "first_blood"
                                        ? "First Blood"
                                        : "Solved"
                                    } at ${cell.solvedAt}`
                              }
                              className="border-l border-slate-100 px-1 py-2 text-center"
                            >
                              {cell?.status === "first_blood" ? (
                                <Crown className="mx-auto size-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                              ) : cell?.status === "solved" ? (
                                <Crown className="mx-auto size-3.5 fill-[#47C4EE]/30 text-[#0EA5E9]" />
                              ) : (
                                <span className="inline-block size-1.5 rounded-full bg-slate-300" />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={4 + MATRIX_CHALLENGES.length}
                      className="px-6 py-10 text-center text-sm font-bold text-[#64748B]"
                    >
                      No players or teams found matching &ldquo;{query}&rdquo;.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <MiraiAIWidget
        contextLabel="Scoreboard & Rankings"
        contextCategory="CTF Analytics"
        contextHint="Tanyakan strategi efisiensi poin atau kategori challenge mana yang cocok dikerjakan lebih dulu."
      />
    </div>
  );
}
