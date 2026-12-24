"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CircleCheck,
  Clock,
  Play,
  Sparkles,
} from "lucide-react";

const STORAGE_KEY = "minicoders:learn-progress-v1";
const SYNC_EVENT = "minicoders:learn-progress";

export type LessonRef = {
  slug: string;
  title: string;
  order: number;
  readTime: string;
};

export type ProgressTrack = {
  id: string;
  name: string;
  lessons: LessonRef[];
};

type LastLesson = { slug: string; trackId: string };

export type LearnProgressState = {
  completed: string[];
  lastVisited: LastLesson | null;
  lastCompleted: LastLesson | null;
};

const EMPTY_STATE: LearnProgressState = {
  completed: [],
  lastVisited: null,
  lastCompleted: null,
};

function readProgress(): LearnProgressState {
  if (typeof window === "undefined") return EMPTY_STATE;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<LearnProgressState>;

    return {
      completed: Array.isArray(parsed.completed)
        ? parsed.completed.filter((slug): slug is string => typeof slug === "string")
        : [],
      lastVisited:
        parsed.lastVisited &&
        typeof parsed.lastVisited.slug === "string" &&
        typeof parsed.lastVisited.trackId === "string"
          ? parsed.lastVisited
          : null,
      lastCompleted:
        parsed.lastCompleted &&
        typeof parsed.lastCompleted.slug === "string" &&
        typeof parsed.lastCompleted.trackId === "string"
          ? parsed.lastCompleted
          : null,
    };
  } catch {
    return EMPTY_STATE;
  }
}

function writeProgress(next: LearnProgressState) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (private mode); progress simply stays in memory.
  }

  window.dispatchEvent(new Event(SYNC_EVENT));
}

export function markLessonVisited(slug: string, trackId: string) {
  const current = readProgress();
  writeProgress({
    ...current,
    lastVisited: { slug, trackId },
  });
}

export function markLessonComplete(slug: string, trackId: string) {
  const current = readProgress();
  const completed = current.completed.includes(slug)
    ? current.completed
    : [...current.completed, slug];

  writeProgress({
    ...current,
    completed,
    lastVisited: { slug, trackId },
    lastCompleted: { slug, trackId },
  });
}

export function resetLearnProgress() {
  writeProgress(EMPTY_STATE);
}

export function useLearnProgress() {
  const [state, setState] = useState<LearnProgressState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setState(readProgress());
      setReady(true);
    };

    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const completedSet = useMemo(
    () => new Set(state.completed),
    [state.completed],
  );

  return {
    ready,
    completed: completedSet,
    lastVisited: state.lastVisited,
    lastCompleted: state.lastCompleted,
  };
}

/**
 * Records the lesson as "last visited" so the Learn homepage can offer a
 * Continue Learning shortcut. Renders nothing.
 */
export function LessonVisitTracker({
  slug,
  trackId,
}: {
  slug: string;
  trackId: string;
}) {
  useEffect(() => {
    markLessonVisited(slug, trackId);
  }, [slug, trackId]);

  return null;
}

/** "Continue Learning" panel — renders only when real progress exists. */
export function ContinueLearning({ tracks }: { tracks: ProgressTrack[] }) {
  const { ready, completed, lastVisited, lastCompleted } = useLearnProgress();

  if (!ready) return null;

  const activeRef = lastCompleted ?? lastVisited;
  if (!activeRef) return null;

  const track = tracks.find((item) => item.id === activeRef.trackId);
  if (!track) return null;

  const doneCount = track.lessons.filter((lesson) =>
    completed.has(lesson.slug),
  ).length;
  const percent = track.lessons.length
    ? Math.round((doneCount / track.lessons.length) * 100)
    : 0;

  const nextLesson =
    track.lessons.find((lesson) => !completed.has(lesson.slug)) ??
    track.lessons[0];
  const lastDoneLesson =
    track.lessons.find((lesson) => lesson.slug === lastCompleted?.slug) ?? null;

  if (doneCount === 0 && !lastVisited) return null;

  return (
    <section
      id="continue-learning"
      aria-labelledby="continue-learning-heading"
      className="relative overflow-hidden rounded-[2rem] border-2 border-border bg-banner-warm text-banner-foreground"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--banner-foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--banner-foreground) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
            <Sparkles className="size-3.5" />
            Continue learning
          </p>
          <h2
            id="continue-learning-heading"
            className="mt-4 font-heading text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-4xl"
          >
            Pick up where you left off
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-7 text-banner-foreground/75">
            {lastDoneLesson
              ? `Last completed: Lesson ${lastDoneLesson.order} — ${lastDoneLesson.title}.`
              : `You started ${track.name}. Your next lesson is ready when you are.`}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-banner-foreground/70">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5 text-banner-accent" />
              {track.name} course
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CircleCheck className="size-3.5 text-banner-accent" />
              {doneCount}/{track.lessons.length} lessons completed
            </span>
          </div>

          <div className="mt-4 max-w-md">
            <div className="flex items-center justify-between text-[11px] font-semibold text-banner-foreground/60">
              <span>Course progress</span>
              <span>{percent}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-banner-foreground/15">
              <div
                className="h-full rounded-full bg-banner-accent transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          <Link
            href={`/learn/${nextLesson.slug}`}
            className="group mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-on-accent bg-brand-yellow px-5 py-3 text-sm font-extrabold text-on-accent shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
          >
            <Play className="size-4 fill-current" />
            Continue Learning
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="rounded-2xl border border-banner-foreground/15 bg-banner-foreground/5 p-5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-banner-foreground/55">
            Next up
          </p>
          <p className="mt-2 font-heading text-xl font-extrabold leading-tight text-banner-foreground">
            {nextLesson.title}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-banner-foreground/70">
            <Clock className="size-3.5 text-banner-accent" />
            Lesson {nextLesson.order} · {nextLesson.readTime}
          </p>
          <Link
            href={`/learn/courses/${track.id}`}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-banner-accent transition-colors hover:text-banner-foreground"
          >
            View {track.name} course
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
