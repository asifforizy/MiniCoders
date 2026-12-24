"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, CircleCheck } from "lucide-react";

import { markLessonComplete, useLearnProgress } from "./progress";

export function LessonStatusPill({ slug }: { slug: string }) {
  const { ready, completed } = useLearnProgress();

  if (!ready || !completed.has(slug)) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success-muted px-3 py-1 text-xs font-bold text-success">
      <CircleCheck className="size-3.5" />
      Completed
    </span>
  );
}

/** Completion action at the end of a lesson; updates local progress. */
export function LessonCompletePanel({
  slug,
  trackId,
  next,
}: {
  slug: string;
  trackId: string;
  next: { slug: string; title: string } | null;
}) {
  const { ready, completed } = useLearnProgress();
  const isDone = ready && completed.has(slug);

  return (
    <section className="rounded-[1.75rem] border-2 border-border bg-card p-5 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
            Lesson progress
          </p>
          <h2 className="mt-1.5 font-heading text-2xl font-extrabold tracking-tight text-foreground">
            {isDone ? "Lesson complete — well done!" : "Finished this lesson?"}
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
            {isDone
              ? "It is saved to your progress. Continue to the next lesson to keep your streak going."
              : "Mark it complete to add it to your progress and continue your course."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          {!isDone ? (
            <button
              type="button"
              onClick={() => markLessonComplete(slug, trackId)}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-border bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
            >
              <CheckCircle2 className="size-4" />
              Mark lesson complete
            </button>
          ) : next ? (
            <Link
              href={`/learn/${next.slug}`}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-border bg-success px-5 py-3 text-sm font-bold text-background transition-colors hover:bg-success/90"
            >
              Next lesson
              <ArrowRight className="size-4" />
            </Link>
          ) : (
            <Link
              href={`/learn/courses/${trackId}`}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-border bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Back to course
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
