import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CircleCheck,
  Clock,
  Sparkles,
} from "lucide-react";

import {
  lessonModules,
  pythonLessons,
  type LessonModule,
} from "@/lib/learn/python-lessons";

export const metadata: Metadata = {
  title: "Learn Python | MiniCoders",
  description:
    "A beginner-friendly Python course covering syntax, variables, data types, input, type conversion, operators, conditionals, lists, tuples, dictionaries, and sets.",
};

function lessonsByModule(module: LessonModule) {
  return pythonLessons.filter((lesson) => lesson.module === module);
}

export default function LearnPage() {
  const firstLesson = pythonLessons[0];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-brand-lavender/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 size-96 rounded-full bg-brand-purple/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-purple/15 bg-card px-3.5 py-1.5 text-xs font-semibold text-brand-purple shadow-soft">
              <Sparkles className="size-3.5 text-brand-orange" />
              Python Basics · Beginner friendly
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Learn{" "}
              <span className="text-gradient-brand">Python</span>{" "}
              from zero, one small step at a time.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-ink-soft sm:text-lg">
              Short, clear lessons that start with your very first print
              statement and finish with lists, tuples, dictionaries, and sets.
              Read, try the examples, and complete a small challenge after every
              lesson.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/learn/${firstLesson.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
              >
                Start learning
                <ArrowRight className="size-4" />
              </Link>

              <Link
                href="#lessons"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold text-ink shadow-soft transition hover:-translate-y-0.5 hover:border-brand-purple/40"
              >
                Browse lessons
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
              <span className="inline-flex items-center gap-2">
                <CircleCheck className="size-4 text-brand-purple" />
                {pythonLessons.length} short lessons
              </span>
              <span className="inline-flex items-center gap-2">
                <CircleCheck className="size-4 text-brand-purple" />
                No setup needed
              </span>
              <span className="inline-flex items-center gap-2">
                <CircleCheck className="size-4 text-brand-purple" />
                Built for beginners
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[36px] bg-brand-lavender/40 blur-2xl" />

            <div className="relative overflow-hidden rounded-[28px] border border-border bg-card text-ink shadow-soft">
              <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-5 py-3.5">
                <span className="size-2.5 rounded-full bg-brand-orange" />
                <span className="size-2.5 rounded-full bg-brand-yellow" />
                <span className="size-2.5 rounded-full bg-brand-purple" />
                <span className="ml-2 text-xs text-ink-soft">first_program.py</span>
              </div>

              <pre className="overflow-x-auto p-5 text-[13px] leading-7 sm:text-sm">
                <code>
                  <span className="text-ink-soft/70"># Your first Python program</span>
                  {"\n"}
                  <span className="text-brand-purple">name</span>
                  <span className="text-ink-soft"> = </span>
                  <span className="text-brand-orange">input</span>
                  <span className="text-ink">(</span>
                  <span className="text-brand-yellow">&quot;Your name: &quot;</span>
                  <span className="text-ink">)</span>
                  {"\n\n"}
                  <span className="text-brand-orange">print</span>
                  <span className="text-ink">(</span>
                  <span className="text-brand-yellow">f&quot;Hello, </span>
                  <span className="text-ink">{"{"}</span>
                  <span className="text-brand-purple">name</span>
                  <span className="text-ink">{"}"}</span>
                  <span className="text-brand-yellow">!&quot;</span>
                  <span className="text-ink">)</span>
                </code>
              </pre>

              <div className="border-t border-border bg-muted/40 px-5 py-4">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                  Output
                </p>
                <pre className="mt-1 font-mono text-[13px] leading-6 text-brand-purple">
                  <code>
                    Your name: Ava{"\n"}
                    Hello, Ava!
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="lessons" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <header className="max-w-2xl">
          <span className="inline-block rounded-full bg-brand-lavender/50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-purple">
            The learning path
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Everything you need to start coding
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink-soft sm:text-base">
            Follow the lessons in order, or jump straight to a topic you want to
            review. Each lesson builds on the one before it.
          </p>
        </header>

        <div className="mt-10 space-y-12">
          {lessonModules.map((module, moduleIndex) => {
            const lessons = lessonsByModule(module);

            return (
              <div key={module}>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Module {moduleIndex + 1}
                    </p>
                    <h3 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                      {module}
                    </h3>
                  </div>

                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    {lessons.length} lessons
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {lessons.map((lesson) => {
                    const Icon = lesson.icon;

                    return (
                      <Link
                        key={lesson.slug}
                        href={`/learn/${lesson.slug}`}
                        className="group flex h-full flex-col rounded-[28px] border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-brand-purple/30 hover:shadow-soft"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-lavender/50">
                            <Icon className="size-5 text-brand-purple" />
                          </span>

                          <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
                            Lesson {String(lesson.order).padStart(2, "0")}
                          </span>
                        </div>

                        <h4 className="mt-4 text-base font-bold tracking-tight text-ink">
                          {lesson.title}
                        </h4>

                        <p className="mt-2 text-sm leading-6 text-ink-soft">
                          {lesson.summary}
                        </p>

                        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-ink-soft">
                            <Clock className="size-3.5" />
                            {lesson.readTime}
                          </span>

                          <span className="inline-flex items-center gap-1 font-semibold text-brand-purple">
                            Read lesson
                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-brand-lavender/30">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-purple text-white shadow-soft">
              <BookOpen className="size-6" />
            </span>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Ready to write your first line?
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-ink-soft">
                Start with a gentle introduction to Python, then work your way
                through the full beginner path.
              </p>
            </div>
          </div>

          <Link
            href={`/learn/${firstLesson.slug}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
          >
            Start learning
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
