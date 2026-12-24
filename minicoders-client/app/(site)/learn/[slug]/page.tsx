import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  ChevronRight,
  CircleCheck,
  Clock,
  Lightbulb,
  Sparkles,
} from "lucide-react";

import { LessonBlocks } from "@/components/learn/lesson-blocks";
import { LessonSidebar } from "@/components/learn/lesson-sidebar";
import {
  LessonCompletePanel,
  LessonStatusPill,
} from "@/components/learn/lesson-actions";
import { LessonPractice } from "@/components/learn/lesson-practice";
import { LessonVisitTracker } from "@/components/learn/progress";
import {
  allLessons,
  getLessonContext,
  getLessonNeighbors,
  lessonsInModule,
  type LessonBlock,
} from "@/lib/learn";

type LessonPageProps = {
  params: Promise<{ slug: string }>;
};

type CodeBlock = Extract<LessonBlock, { type: "code" }>;

export function generateStaticParams() {
  return allLessons.map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({
  params,
}: LessonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const context = getLessonContext(slug);

  if (!context) {
    return { title: "Lesson not found | MiniCoders" };
  }

  return {
    title: `${context.lesson.title} | ${context.track.name} | MiniCoders`,
    description: context.lesson.description,
  };
}

function LessonShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {children}
      </div>
    </main>
  );
}

function LessonSkeleton() {
  return (
    <LessonShell>
      <div className="mb-8 h-5 w-64 animate-pulse rounded-full bg-muted" />
      <div className="grid gap-10 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className="hidden space-y-4 lg:block">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-muted" />
          <div className="h-44 animate-pulse rounded-lg bg-muted/60" />
        </div>
        <div>
          <div className="h-9 w-3/4 animate-pulse rounded-full bg-muted" />
          <div className="mt-4 h-4 w-full animate-pulse rounded-full bg-muted" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded-full bg-muted" />
          <div className="mt-8 h-40 animate-pulse rounded-2xl bg-muted/60" />
        </div>
      </div>
    </LessonShell>
  );
}

export default function LessonPage({ params }: LessonPageProps) {
  return (
    <Suspense fallback={<LessonSkeleton />}>
      <LessonContent params={params} />
    </Suspense>
  );
}

async function LessonContent({ params }: LessonPageProps) {
  const { slug } = await params;
  const context = getLessonContext(slug);

  if (!context) {
    notFound();
  }

  const { lesson, track } = context;
  const { previous, next } = getLessonNeighbors(slug);
  const Icon = lesson.icon;

  const codeBlock =
    (lesson.blocks.find(
      (block): block is CodeBlock => block.type === "code",
    ) as CodeBlock | undefined) ?? null;

  const sidebarModules = track.modules
    .map((module) => ({
      name: module,
      lessons: lessonsInModule(track, module).map((item) => ({
        slug: item.slug,
        title: item.title,
        order: item.order,
      })),
    }))
    .filter((module) => module.lessons.length > 0);

  const nextLesson = next ? { slug: next.slug, title: next.title } : null;

  return (
    <LessonShell>
      <LessonVisitTracker slug={lesson.slug} trackId={track.id} />

      <div className="mb-6 flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link
          href="/learn"
          className="inline-flex shrink-0 items-center gap-1.5 transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Learn
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <Link
          href={`/learn/courses/${track.id}`}
          className="shrink-0 transition hover:text-foreground"
        >
          {track.name}
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <span className="hidden shrink-0 text-muted-foreground sm:inline">
          {lesson.module}
        </span>
        <ChevronRight className="hidden size-3.5 shrink-0 sm:block" />
        <span className="truncate text-foreground">{lesson.title}</span>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <LessonSidebar
            activeSlug={lesson.slug}
            trackId={track.id}
            trackName={track.name}
            modules={sidebarModules}
          />
        </aside>

        <article className="min-w-0">
          {/* Lesson header */}
          <header className="relative overflow-hidden rounded-[1.75rem] border-2 border-border bg-card p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-lavender/50 px-3 py-1 text-xs font-bold text-brand-purple-text">
                <Icon className="size-3.5" />
                {lesson.module}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                <Clock className="size-3.5" />
                {lesson.readTime}
              </span>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                Lesson {lesson.order} of {track.lessons.length}
              </span>
              <LessonStatusPill slug={lesson.slug} />
            </div>

            <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-[-0.03em] text-foreground sm:text-4xl">
              {lesson.title}
            </h1>

            <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground sm:text-base">
              {lesson.description}
            </p>
          </header>

          {/* Objectives */}
          <section className="mt-5 rounded-2xl border-2 border-border bg-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-accent-text">
              <CircleCheck className="size-4 text-brand-purple-text" />
              What you will learn
            </h2>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {lesson.objectives.map((objective) => (
                <li
                  key={objective}
                  className="flex items-start gap-2.5 text-sm leading-6 text-foreground/85"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  {objective}
                </li>
              ))}
            </ul>
          </section>

          {/* Lesson content */}
          <div className="mt-8 max-w-3xl">
            <LessonBlocks blocks={lesson.blocks} language={track.id} />
          </div>

          {/* Key takeaways */}
          <section className="mt-8 max-w-3xl rounded-[1.5rem] border-2 border-border bg-banner-warm p-5 text-banner-foreground sm:p-6">
            <h2 className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-banner-accent">
              <Lightbulb className="size-4" />
              Key takeaways
            </h2>
            <ul className="mt-3 space-y-2.5">
              {lesson.keyPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-6 text-banner-foreground/85"
                >
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-banner-accent" />
                  {point}
                </li>
              ))}
            </ul>
          </section>

          {/* Practice */}
          <section className="mt-8 max-w-3xl">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
                  Practice
                </p>
                <h2 className="mt-1.5 font-heading text-2xl font-extrabold tracking-tight text-foreground">
                  Try it yourself
                </h2>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                Edit the example and see what happens
              </span>
            </div>

            <p className="mt-3 text-sm leading-7 text-foreground/85">
              {lesson.practice}
            </p>

            <div className="mt-4">
              <LessonPractice
                language={track.id}
                starterCode={codeBlock?.code ?? ""}
                referenceOutput={codeBlock?.output}
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Tip: type the code by hand instead of copying it. Fixing your own
              mistakes is where the learning happens.
            </p>
          </section>

          {/* ASTA helper */}
          <section className="mt-6 flex max-w-3xl flex-col gap-4 rounded-[1.5rem] border-2 border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-border bg-brand-lavender/50 text-brand-purple-text">
                <Bot className="size-5" />
              </span>
              <div>
                <h2 className="font-heading text-lg font-extrabold tracking-tight text-foreground">
                  Stuck on something in this lesson?
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  ASTA can explain the idea again, give a hint or check your
                  practice code.
                </p>
              </div>
            </div>
            <Link
              href="/asta"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-border bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Sparkles className="size-4" />
              Ask ASTA
            </Link>
          </section>

          {/* Completion tracking */}
          <div className="mt-6 max-w-3xl">
            <LessonCompletePanel
              slug={lesson.slug}
              trackId={track.id}
              next={nextLesson}
            />
          </div>

          {/* Previous / next */}
          <nav
            aria-label="Lesson navigation"
            className="mt-6 grid max-w-3xl gap-3 border-t-2 border-border pt-6 sm:grid-cols-2"
          >
            {previous ? (
              <Link
                href={`/learn/${previous.slug}`}
                className="group flex flex-col rounded-xl border-2 border-border bg-card p-4 transition hover:border-brand-purple/40 hover:bg-muted/40"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <ArrowLeft className="size-3.5" />
                  Previous lesson
                </span>
                <span className="mt-1 text-sm font-semibold text-foreground group-hover:text-brand-purple-text">
                  {previous.title}
                </span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}

            {next ? (
              <Link
                href={`/learn/${next.slug}`}
                className="group flex flex-col rounded-xl border-2 border-border bg-card p-4 text-right transition hover:border-brand-purple/40 hover:bg-muted/40 sm:col-start-2"
              >
                <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-muted-foreground">
                  Next lesson
                  <ArrowRight className="size-3.5" />
                </span>
                <span className="mt-1 text-sm font-semibold text-foreground group-hover:text-brand-purple-text">
                  {next.title}
                </span>
              </Link>
            ) : (
              <Link
                href={`/learn/courses/${track.id}`}
                className="group flex flex-col rounded-xl border-2 border-border bg-card p-4 text-right transition hover:border-brand-purple/40 hover:bg-muted/40 sm:col-start-2"
              >
                <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-muted-foreground">
                  Course complete
                  <ArrowRight className="size-3.5" />
                </span>
                <span className="mt-1 text-sm font-semibold text-foreground group-hover:text-brand-purple-text">
                  Back to the {track.name} course
                </span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </LessonShell>
  );
}
