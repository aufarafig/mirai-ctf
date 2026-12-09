"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import TransitionLink from "@/components/transition/TransitionLink";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  Download,
  FileText,
  Globe,
  HardDrive,
  KeyRound,
  Network,
  Play,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  COURSES,
  Course,
  CourseCategory,
  DIFFICULTY_META,
} from "@/src/data/mockData";
import SekaiBackground from "../components/sekai/SekaiBackground";
import BurgerNavigation from "../components/BurgerNavigation";
import Phone from "../components/phone";
import MiraiAIWidget from "../components/sekai/MiraiAIWidget";

const COURSE_CATEGORIES: {
  id: CourseCategory;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "All", label: "All" },
  { id: "Networking", label: "Networking", icon: Network },
  { id: "Web Security", label: "Web Security", icon: Globe },
  { id: "Cryptography", label: "Cryptography", icon: KeyRound },
  { id: "Linux & Forensics", label: "Linux & Forensics", icon: HardDrive },
  { id: "Reverse Eng.", label: "Reverse Eng.", icon: Cpu },
];

export default function CoursesPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CourseCategory>("All");
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    COURSES[0].id
  );
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string>(
    COURSES[0].episodes[0].id
  );
  const [activeTab, setActiveTab] = useState<
    "overview" | "episodes" | "resources"
  >("episodes");
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(
    () => {
      const map: Record<string, boolean> = {};
      for (const course of COURSES) {
        for (const ep of course.episodes) {
          if (ep.completed) map[ep.id] = true;
        }
      }
      return map;
    }
  );
  const [resourceToast, setResourceToast] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [aiSignal, setAiSignal] = useState(0);
  const [aiPendingPrompt, setAiPendingPrompt] = useState<string | undefined>(
    undefined
  );

  const pageRef = useRef<HTMLDivElement>(null);
  const playerWrapRef = useRef<HTMLDivElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  const visibleCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSES.filter((c) => {
      const matchesCat =
        activeCategory === "All" || c.category === activeCategory;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, query]);

  const selectedCourse: Course =
    COURSES.find((c) => c.id === selectedCourseId) ?? COURSES[0];

  const activeEpisode =
    selectedCourse.episodes.find((ep) => ep.id === selectedEpisodeId) ??
    selectedCourse.episodes[0];

  const getCourseProgress = (course: Course) => {
    const done = course.episodes.filter((ep) => completedMap[ep.id]).length;
    const total = course.episodes.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done, total, pct };
  };

  const selectedProgress = getCourseProgress(selectedCourse);

  useEffect(() => {
    if (!playerWrapRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        playerWrapRef.current,
        { opacity: 0.55, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.28, ease: "power3.out" }
      );
    }, playerWrapRef);
    return () => ctx.revert();
  }, [activeEpisode.id]);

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
  }, [activeTab, selectedCourse.id]);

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

  const handleSelectCourse = (course: Course) => {
    setSelectedCourseId(course.id);
    setSelectedEpisodeId(course.episodes[0].id);
    setMobileDrawerOpen(true);
  };

  const toggleEpisodeDone = (episodeId: string) => {
    setCompletedMap((prev) => ({ ...prev, [episodeId]: !prev[episodeId] }));
  };

  const handleAskLessonAI = () => {
    setAiPendingPrompt("Jelaskan konsep ini");
    setAiSignal((prev) => prev + 1);
  };

  const renderTabletContent = () => (
    <div className="flex h-full lg:h-[calc(100vh-150px)] flex-col overflow-hidden text-white">
      {/* 16:9 YouTube Player */}
      <div
        ref={playerWrapRef}
        className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl border border-white/25 bg-[#1E2238] shadow-md"
      >
        <iframe
          key={activeEpisode.youtubeId}
          src={`https://www.youtube.com/embed/${activeEpisode.youtubeId}?rel=0`}
          title={activeEpisode.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>

      {/* Course & Episode Meta */}
      <div className="mt-3.5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#0F766E]/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#CCFBF1]">
              {selectedCourse.category}
            </span>
            <span className="text-xs font-semibold text-white/80">
              EP {activeEpisode.number} • {activeEpisode.duration}
            </span>
          </div>
          <h1 className="sekai-display mt-1 truncate text-lg font-black tracking-tight sm:text-xl">
            {selectedCourse.title}
          </h1>
          <p className="truncate text-xs font-medium text-white/75">
            {selectedCourse.instructor}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAskLessonAI}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#34D399]/50 bg-[#34D399]/20 px-3 py-1 text-[11px] font-extrabold text-[#A7F3D0] transition hover:scale-[1.03] hover:bg-[#34D399]/30 active:scale-95"
        >
          <Sparkles className="size-3.5 text-[#34D399]" />
          Ask Mirai AI about this lesson
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mt-2.5 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#484B70]">
          <div
            style={{ width: `${selectedProgress.pct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#34D399] to-[#47C4EE] transition-all duration-300"
          />
        </div>
        <span className="text-[11px] font-extrabold tabular-nums text-[#6EE7B7]">
          {selectedProgress.pct}% ({selectedProgress.done}/{selectedProgress.total})
        </span>
      </div>

      {/* Tabs attached to outlined box */}
      <div className="mt-3 flex items-end gap-1">
        {(
          [
            { id: "episodes", label: "Playlist / Episodes" },
            { id: "overview", label: "Overview" },
            { id: "resources", label: "Resources" },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-t-lg px-3.5 py-1.5 text-xs font-bold transition ${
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

      {/* Outlined Tab Body */}
      <div
        ref={tabContentRef}
        className="sekai-scrollbar flex-1 space-y-2 overflow-y-auto rounded-b-xl rounded-tr-xl border border-white/25 bg-[#5E6186]/40 p-3.5"
      >
        {activeTab === "episodes" && (
          <div className="space-y-2">
            {selectedCourse.episodes.map((ep) => {
              const isPlaying = ep.id === activeEpisode.id;
              const isDone = Boolean(completedMap[ep.id]);
              return (
                <div
                  key={ep.id}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                    isPlaying
                      ? "border-[#34D399] bg-white text-[#2E3148] shadow-sm"
                      : "border-white/15 bg-[#4D5073]/80 text-white hover:bg-[#4D5073]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedEpisodeId(ep.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                        isPlaying
                          ? "bg-[#34D399] text-[#1B2138]"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      {isPlaying ? <Play className="size-3.5 fill-current" /> : ep.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold sm:text-sm">
                        {ep.title}
                      </p>
                      <p
                        className={`truncate text-[11px] ${
                          isPlaying ? "text-[#64748B]" : "text-white/70"
                        }`}
                      >
                        {ep.summary}
                      </p>
                    </div>
                  </button>

                  <span
                    className={`shrink-0 font-mono text-[11px] font-bold tabular-nums ${
                      isPlaying ? "text-[#475569]" : "text-white/75"
                    }`}
                  >
                    {ep.duration}
                  </span>

                  <button
                    type="button"
                    aria-label={
                      isDone ? "Mark episode incomplete" : "Mark episode complete"
                    }
                    onClick={() => toggleEpisodeDone(ep.id)}
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border transition ${
                      isDone
                        ? "border-[#2ECC71] bg-[#2ECC71] text-[#1B2138]"
                        : isPlaying
                        ? "border-slate-300 text-slate-400 hover:border-[#2ECC71]"
                        : "border-white/25 text-white/50 hover:border-[#2ECC71]"
                    }`}
                  >
                    <Check className="size-3.5 stroke-[3]" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "overview" && (
          <div className="space-y-3">
            <div>
              <h2 className="mb-1 text-xs font-bold text-[#6EE7B7]">
                Lesson Overview
              </h2>
              <p className="text-xs leading-relaxed text-white/90 sm:text-[13px]">
                {selectedCourse.overview}
              </p>
            </div>
            <div className="rounded-lg border border-white/15 bg-[#4D5073]/70 p-3">
              <p className="text-[11px] font-bold text-[#6EE7B7]">
                Current Episode Focus
              </p>
              <p className="mt-1 text-xs font-bold text-white">
                {activeEpisode.title}
              </p>
              <p className="mt-0.5 text-xs text-white/80">
                {activeEpisode.summary}
              </p>
            </div>
          </div>
        )}

        {activeTab === "resources" && (
          <div className="space-y-2">
            {resourceToast && (
              <p className="text-xs font-bold text-[#6EE7B7]">{resourceToast}</p>
            )}
            {selectedCourse.resources.map((res) => (
              <button
                key={res.title}
                type="button"
                onClick={() => {
                  setResourceToast(`Preparing ${res.title}...`);
                  setTimeout(() => setResourceToast(null), 2000);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/15 bg-[#4D5073]/80 px-3.5 py-2.5 text-left transition hover:bg-[#4D5073] active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="size-4 shrink-0 text-[#34D399]" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-white">
                      {res.title}
                    </p>
                    <p className="text-[10px] text-white/70">
                      {res.type} • {res.size}
                    </p>
                  </div>
                </div>
                <Download className="size-4 shrink-0 text-white/80" />
              </button>
            ))}
          </div>
        )}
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
                placeholder="Search courses or topics..."
                aria-label="Search courses"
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

          <div className="mt-2.5 flex justify-end pr-2">
            <span className="text-sm font-bold text-white/95 drop-shadow-[0_1px_2px_rgba(30,32,60,0.6)]">
              {COURSES.length} Modules
            </span>
          </div>

          <div className="mt-3 flex min-h-0 flex-1 gap-4 sm:gap-5">
            {/* Slim Vertical Category Pill */}
            <nav
              aria-label="Course categories"
              className="my-auto flex h-fit w-14 shrink-0 flex-col items-center gap-2.5 rounded-full border border-white/35 bg-[#686B92]/60 py-4 shadow-lg backdrop-blur-md"
            >
              <span className="text-xs text-white/60">▲</span>
              {COURSE_CATEGORIES.map((cat) => {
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

            {/* Transparent Hairline Course List */}
            <div className="sekai-scrollbar min-h-0 flex-1 overflow-y-auto pr-1">
              {visibleCourses.length > 0 ? (
                visibleCourses.map((course) => {
                  const selected = selectedCourse.id === course.id;
                  const progress = getCourseProgress(course);
                  const isComplete = progress.pct === 100;
                  const cDiff = DIFFICULTY_META[course.difficulty];

                  return (
                    <button
                      key={course.id}
                      type="button"
                      data-animate="card"
                      onClick={() => handleSelectCourse(course)}
                      aria-pressed={selected}
                      className={`course-row-item relative flex w-full items-center gap-5 text-left transition-all duration-200 ${
                        selected
                          ? "my-2.5 rounded-2xl bg-white/88 px-6 py-6 text-[#2E3148] shadow-[0_12px_32px_rgba(36,38,66,0.2)] backdrop-blur-md"
                          : "border-b border-white/45 bg-transparent px-4 py-5 text-white hover:bg-white/12"
                      }`}
                    >
                      {/* Module / 100% Check Circle */}
                      <div
                        className={`flex shrink-0 items-center justify-center rounded-full font-black tabular-nums shadow-sm ${
                          selected ? "size-[68px] text-2xl" : "size-15 text-xl"
                        } ${
                          isComplete
                            ? "bg-[#2ECC71] text-[#1B2138]"
                            : selected
                            ? "bg-[#6366F1] text-white"
                            : "bg-[#363A54]/85 text-white"
                        }`}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="size-8" />
                        ) : (
                          course.moduleNumber
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`truncate font-extrabold ${
                              selected
                                ? "text-2xl leading-tight text-[#2E3148] sm:text-[26px]"
                                : "text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(30,32,60,0.55)] sm:text-2xl"
                            }`}
                          >
                            {course.title}
                          </span>
                          {isComplete && (
                            <span className="shrink-0 rounded-full bg-[#2ECC71]/20 px-2.5 py-0.5 text-xs font-black text-[#16A34A]">
                              100%
                            </span>
                          )}
                        </div>

                        <div
                          className={`mt-1 flex flex-wrap items-center gap-2 font-medium ${
                            selected
                              ? "text-base text-[#475569] sm:text-lg"
                              : "text-sm text-white/90 drop-shadow-[0_1px_2px_rgba(30,32,60,0.5)] sm:text-base"
                          }`}
                        >
                          <span>{course.category}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-4" />
                            {course.totalDuration}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="size-4" />
                            {course.episodes.length} videos
                          </span>
                        </div>

                        <div className="mt-2 flex items-center gap-2.5">
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4].map((pip) => (
                              <span
                                key={pip}
                                style={{
                                  backgroundColor:
                                    pip <= cDiff.pips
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
                          <span
                            className={`text-xs font-extrabold uppercase ${
                              selected ? "text-[#059669]" : "text-[#A7F3D0]"
                            }`}
                          >
                            {progress.pct}% Complete
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="rounded-2xl bg-[#4A4E6E]/60 p-8 text-center text-base font-semibold text-white/90 backdrop-blur-md">
                  No courses match your search or category filter.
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
                Back to Courses
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <Phone>{renderTabletContent()}</Phone>
            </div>
          </div>
        </div>
      )}

      <MiraiAIWidget
        contextLabel={`${selectedCourse.title} (${activeEpisode.title})`}
        contextCategory={selectedCourse.category}
        contextHint={`Fokus pada episode "${activeEpisode.title}": ${activeEpisode.summary}`}
        openSignal={aiSignal}
        pendingPrompt={aiPendingPrompt}
      />
    </div>
  );
}
