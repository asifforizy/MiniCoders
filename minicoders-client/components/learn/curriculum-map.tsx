"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleCheck,
  Clock,
  Play,
} from "lucide-react";

import { useLearnProgress } from "./progress";

export type CurriculumLesson = {
  slug: string;
  title: string;
  summary: string;
  order: number;
  readTime: string;
};

export type CurriculumChapter = {
  name: string;
  lessons: CurriculumLesson[];
};

export type CurriculumTrack = {
  id: string;
  name: string;
  chapters: CurriculumChapter[];
};

function allLessons(track: CurriculumTrack) {
  return track.chapters.flatMap((chapter) => chapter.lessons);
}

/** Finds the next lesson a learner should open and real completion counts. */
function useTrackStatus(track: CurriculumTrack) {
  const { ready, completed } = useLearnProgress();
  const lessons = allLessons(track);
  const doneCount = lessons.filter((lesson) =>
    completed.has(lesson.slug),
  ).length;
  const nextLesson =
    lessons.find((lesson) => !completed.has(lesson.slug)) ?? lessons[0] ?? null;
  const percent = lessons.length
    ? Math.round((doneCount / lessons.length) * 100)
    : 0;

  return { ready, completed, lessons, doneCount, nextLesson, percent };
}

function LessonRow({
  lesson,
  index,
  state,
}: {
  lesson: CurriculumLesson;
  index: number;
  state: "completed" | "current" | "open";
}) {
  return (
    <Link
      href={`/learn/${lesson.slug}`}
      className={`group flex items-start gap-3 rounded-xl border-2 px-3.5 py-3 transition-all duration-200 sm:items-center sm:gap-4 ${
        state === "current"
          ? "border-brand-purple/40 bg-brand-lavender/25 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--brand-lavender)]"
          : "border-border bg-card hover:-translate-y-0.5 hover:border-brand-purple/40"
      }`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold ${
          state === "completed"
            ? "border-success/40 bg-success text-background"
            : state === "current"
              ? "border-border bg-primary text-primary-foreground"
              : "border-border bg-muted text-muted-foreground"
        }`}
      >
        {state === "completed" ? (
          <Check className="size-4" strokeWidth={3} />
        ) : state === "current" ? (
          <Play className="size-3.5 fill-current" />
        ) : (
          String(index + 1).padStart(2, "0")
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-heading text-base font-extrabold tracking-tight text-foreground">
            {lesson.title}
          </span>
          {state === "current" && (
            <span className="rounded-full bg-brand-lavender/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-purple-text">
              Up next
            </span>
          )}
          {state === "completed" && (
            <span className="rounded-full bg-success-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-success">
              Done
            </span>
          )}
        </span>
        <span className="mt-0.5 hidden text-sm leading-6 text-muted-foreground sm:block">
          {lesson.summary}
        </span>
      </span>

      <span className="hidden shrink-0 items-center gap-1.5 text-xs font-semibold text-muted-foreground sm:inline-flex">
        <Clock className="size-3.5" />
        {lesson.readTime}
      </span>
      <ArrowRight className="mt-1 size-4 shrink-0 text-brand-purple-text transition-transform duration-200 group-hover:translate-x-0.5 sm:mt-0" />
    </Link>
  );
}

function ChapterList({
  chapters,
  completed,
}: {
  chapters: CurriculumChapter[];
  completed: Set<string>;
}) {
  // First uncompleted lesson across the whole course is "current".
  const currentSlug = (() => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        if (!completed.has(lesson.slug)) return lesson.slug;
      }
    }
    return null;
  })();

  return (
    <div className="space-y-8">
      {chapters.map((chapter, chapterIndex) => (
        <div key={chapter.name} className="relative">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-border bg-code-surface font-mono text-xs font-extrabold text-code-foreground">
              {chapterIndex + 1}
            </span>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Chapter {chapterIndex + 1}
              </p>
              <h3 className="font-heading text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                {chapter.name}
              </h3>
            </div>
          </div>

          <ul className="mt-4 space-y-2.5 border-l-2 border-dashed border-border pl-4 sm:pl-6">
            {chapter.lessons.map((lesson, lessonIndex) => {
              const state = completed.has(lesson.slug)
                ? "completed"
                : lesson.slug === currentSlug
                  ? "current"
                  : "open";
              return (
                <li key={lesson.slug}>
                  <LessonRow
                    lesson={lesson}
                    index={lessonIndex}
                    state={state}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Course-page curriculum with real progress indicators. */
export function CourseCurriculum({ track }: { track: CurriculumTrack }) {
  const { completed, percent, doneCount, lessons } = useTrackStatus(track);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3">
        <span className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
          <CircleCheck className="size-4 text-success" />
          {doneCount} of {lessons.length} lessons completed
        </span>
        <div className="flex items-center gap-3">
          <div className="h-2 w-28 overflow-hidden rounded-full bg-muted sm:w-40">
            <div
              className="h-full rounded-full bg-success transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="font-mono text-xs font-bold text-muted-foreground">
            {percent}%
          </span>
        </div>
      </div>

      <ChapterList chapters={track.chapters} completed={completed} />
    </div>
  );
}

/** Multi-language roadmap with tabs; used on the Learn homepage. */
export function LearningRoadmap({ tracks }: { tracks: CurriculumTrack[] }) {
  const { ready, completed, lastVisited, lastCompleted } = useLearnProgress();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeRef = lastCompleted ?? lastVisited;
  const defaultId =
    ready &&
    activeRef &&
    tracks.some((track) => track.id === activeRef.trackId)
      ? activeRef.trackId
      : (tracks[0]?.id ?? "");
  const resolvedId = selectedId ?? defaultId;

  const selectedTrack = useMemo(
    () => tracks.find((track) => track.id === resolvedId) ?? tracks[0],
    [tracks, resolvedId],
  );

  if (!selectedTrack) return null;

  const status = (() => {
    const lessons = allLessons(selectedTrack);
    const doneCount = lessons.filter((lesson) =>
      completed.has(lesson.slug),
    ).length;
    const nextLesson =
      lessons.find((lesson) => !completed.has(lesson.slug)) ?? lessons[0] ?? null;
    return {
      lessons,
      doneCount,
      nextLesson,
      percent: lessons.length
        ? Math.round((doneCount / lessons.length) * 100)
        : 0,
    };
  })();

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {tracks.map((track) => {
          const isActive = track.id === selectedTrack.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelectedId(track.id)}
              aria-pressed={isActive}
              className={`rounded-xl border-2 px-4 py-2 text-sm font-bold transition-colors ${
                isActive
                  ? "border-border bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-brand-purple/40 hover:text-foreground"
              }`}
            >
              {track.name}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-border bg-card px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <CircleCheck className="size-4 text-success" />
            {status.doneCount}/{status.lessons.length} completed
          </span>
          <span>{selectedTrack.chapters.length} chapters</span>
          {status.nextLesson && (
            <span>
              Next: Lesson {status.nextLesson.order} — {status.nextLesson.title}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="h-2 w-28 overflow-hidden rounded-full bg-muted sm:w-40">
            <div
              className="h-full rounded-full bg-success transition-all"
              style={{ width: `${status.percent}%` }}
            />
          </div>
          <span className="font-mono text-xs font-bold text-muted-foreground">
            {status.percent}%
          </span>
        </div>
      </div>

      <div className="mt-8">
        <ChapterList
          chapters={selectedTrack.chapters}
          completed={completed}
        />
      </div>
    </div>
  );
}

/** Course hero CTA that resumes the real next uncompleted lesson. */
export function CourseStartButton({
  lessons,
}: {
  lessons: { slug: string; title: string }[];
}) {
  const { ready, completed } = useLearnProgress();
  const firstLesson = lessons[0];
  const doneCount = lessons.filter((lesson) =>
    completed.has(lesson.slug),
  ).length;
  const nextLesson =
    lessons.find((lesson) => !completed.has(lesson.slug)) ?? firstLesson;
  const allDone = lessons.length > 0 && doneCount === lessons.length;

  const label = !ready || doneCount === 0
    ? "Start Learning"
    : allDone
      ? "Review from the start"
      : "Continue Learning";

  if (!nextLesson) return null;

  return (
    <Link
      href={`/learn/${nextLesson.slug}`}
      className="group inline-flex items-center gap-2 rounded-xl border-2 border-on-accent bg-brand-yellow px-6 py-3.5 text-[15px] font-extrabold text-on-accent shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
    >
      <Play className="size-4 fill-current" />
      {label}
      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}

/** Compact real-progress readout for a course showcase (hidden until ready). */
export function CourseProgressInline({
  lessons,
}: {
  lessons: { slug: string }[];
}) {
  const { ready, completed } = useLearnProgress();
  if (!ready || lessons.length === 0) return null;

  const done = lessons.filter((lesson) => completed.has(lesson.slug)).length;
  if (done === 0) return null;
  const percent = Math.round((done / lessons.length) * 100);

  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <span
          className="block h-full rounded-full bg-success"
          style={{ width: `${percent}%` }}
        />
      </span>
      {done}/{lessons.length} done
    </span>
  );
}
