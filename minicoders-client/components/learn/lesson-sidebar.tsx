"use client";

import Link from "next/link";
import { BookOpen, Check, Play } from "lucide-react";

import { useLearnProgress } from "./progress";

export type SidebarLesson = {
  slug: string;
  title: string;
  order: number;
};

export type SidebarModule = {
  name: string;
  lessons: SidebarLesson[];
};

export function LessonSidebar({
  activeSlug,
  trackId,
  trackName,
  modules,
}: {
  activeSlug: string;
  trackId: string;
  trackName: string;
  modules: SidebarModule[];
}) {
  const { completed } = useLearnProgress();

  const orderedLessons = modules.flatMap((module) => module.lessons);
  const nextLesson =
    orderedLessons.find((lesson) => !completed.has(lesson.slug)) ?? null;
  const currentSlug = nextLesson?.slug ?? null;

  return (
    <nav aria-label={`${trackName} lessons`} className="space-y-6">
      <Link
        href={`/learn/courses/${trackId}`}
        className="flex items-center gap-2 text-sm font-semibold text-foreground transition hover:text-brand-purple-text"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
          <BookOpen className="size-4 text-brand-purple-text" />
        </span>
        {trackName} course
      </Link>

      <div className="space-y-5">
        {modules.map((module) => (
          <div key={module.name}>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {module.name}
            </p>

            <ul className="space-y-0.5 border-l border-border">
              {module.lessons.map((lesson) => {
                const isActive = lesson.slug === activeSlug;
                const isDone = completed.has(lesson.slug);
                const isCurrent = !isDone && lesson.slug === currentSlug;

                return (
                  <li key={lesson.slug}>
                    <Link
                      href={`/learn/${lesson.slug}`}
                      className={`-ml-px flex items-center gap-2 border-l-2 py-2 pl-3 text-sm transition ${
                        isActive
                          ? "border-primary font-semibold text-foreground"
                          : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                      }`}
                    >
                      <span
                        className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          isDone
                            ? "bg-success text-background"
                            : isCurrent
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isDone ? (
                          <Check className="size-3" strokeWidth={3} />
                        ) : isCurrent ? (
                          <Play className="size-2.5 fill-current" />
                        ) : (
                          lesson.order
                        )}
                      </span>
                      <span className="truncate">{lesson.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
