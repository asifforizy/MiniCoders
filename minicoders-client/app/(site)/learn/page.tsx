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
  allLessons,
  lessonsInModule,
  tracks,
  type Track,
} from "@/lib/learn";

export const metadata: Metadata = {
  title: "Learn to code | MiniCoders",
  description:
    "Free beginner courses in Python, JavaScript, C and Java. Short lessons, clear examples and a practice task after every topic.",
};

export default function LearnPage() {
  const firstLesson = tracks[0].lessons[0];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-brand-lavender/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 size-96 rounded-full bg-brand-purple/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-lg border border-brand-purple/15 bg-card px-3.5 py-1.5 text-xs font-semibold text-brand-purple-text shadow-soft">
              <Sparkles className="size-3.5 text-brand-orange" />
              {tracks.length} courses · Beginner friendly
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Learn{" "}
              <span className="text-gradient-brand">Python</span>, JavaScript, C
              and Java from zero.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Pick a language and work through short, clear lessons. Every lesson
              has runnable examples, a summary of the key ideas, and a small
              challenge so the learning sticks.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/learn/${firstLesson.slug}`}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-brand px-6 py-3 text-sm font-semibold text-brand-foreground shadow-glow transition hover:-translate-y-0.5"
              >
                Start with Python
                <ArrowRight className="size-4" />
              </Link>

              <Link
                href="#courses"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground shadow-soft transition hover:-translate-y-0.5 hover:border-brand-purple/40"
              >
                Browse courses
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {tracks.map((track) => (
                <Link
                  key={track.id}
                  href={`#${track.id}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition hover:border-brand-purple/40 hover:text-brand-purple-text"
                >
                  <track.icon className="size-3.5" />
                  {track.name}
                  <span className="text-muted-foreground">
                    {track.lessons.length}
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <CircleCheck className="size-4 text-brand-purple-text" />
                {allLessons.length} short lessons
              </span>
              <span className="inline-flex items-center gap-2">
                <CircleCheck className="size-4 text-brand-purple-text" />
                No setup needed
              </span>
              <span className="inline-flex items-center gap-2">
                <CircleCheck className="size-4 text-brand-purple-text" />
                Built for beginners
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-brand-lavender/40 blur-2xl" />

            <div className="relative overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-soft">
              <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-5 py-3.5">
                <span className="size-2.5 rounded-full bg-brand-orange" />
                <span className="size-2.5 rounded-full bg-brand-yellow" />
                <span className="size-2.5 rounded-full bg-brand-purple" />
                <span className="ml-2 text-xs text-muted-foreground">
                  first_program.py
                </span>
              </div>

              <pre className="overflow-x-auto p-5 text-[13px] leading-7 sm:text-sm">
                <code>
                  <span className="text-muted-foreground/70">
                    # Your first Python program
                  </span>
                  {"\n"}
                  <span className="text-brand-purple-text">name</span>
                  <span className="text-muted-foreground"> = </span>
                  <span className="text-brand-orange">input</span>
                  <span className="text-foreground">(</span>
                  <span className="text-brand-yellow">&quot;Your name: &quot;</span>
                  <span className="text-foreground">)</span>
                  {"\n\n"}
                  <span className="text-brand-orange">print</span>
                  <span className="text-foreground">(</span>
                  <span className="text-brand-yellow">f&quot;Hello, </span>
                  <span className="text-foreground">{"{"}</span>
                  <span className="text-brand-purple-text">name</span>
                  <span className="text-foreground">{"}"}</span>
                  <span className="text-brand-yellow">!&quot;</span>
                  <span className="text-foreground">)</span>
                </code>
              </pre>

              <div className="border-t border-border bg-muted/40 px-5 py-4">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Output
                </p>
                <pre className="mt-1 font-mono text-[13px] leading-6 text-brand-purple-text">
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

      <section
        id="courses"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <header className="max-w-2xl">
          <span className="inline-block rounded-lg bg-brand-lavender/50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-purple-text">
            Choose your language
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Four courses, one learning path
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Start with Python if you are brand new. Move to JavaScript to build
            things on the web, and try C or Java when you want to understand how
            software works under the hood.
          </p>
        </header>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tracks.map((track) => (
            <Link
              key={track.id}
              href={`#${track.id}`}
              className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-brand-purple/30 hover:shadow-soft"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-lavender/50">
                <track.icon className="size-5 text-brand-purple-text" />
              </span>

              <h3 className="mt-4 text-lg font-bold tracking-tight text-foreground group-hover:text-brand-purple-text">
                {track.name}
              </h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-brand-purple-text">
                {track.tagline}
              </p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {track.description}
              </p>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <BookOpen className="size-3.5" />
                  {track.lessons.length} lessons
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-brand-purple-text">
                  View
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {tracks.map((track) => (
        <TrackLessons key={track.id} track={track} />
      ))}

      <section className="bg-brand-lavender/30">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-purple text-brand-foreground shadow-soft">
              <BookOpen className="size-6" />
            </span>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Ready to write your first line?
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                Start with a gentle introduction to Python, then try a second
                language once you feel at home.
              </p>
            </div>
          </div>

          <Link
            href={`/learn/${firstLesson.slug}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gradient-brand px-6 py-3 text-sm font-semibold text-brand-foreground shadow-glow transition hover:-translate-y-0.5"
          >
            Start learning
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}

function TrackLessons({ track }: { track: Track }) {
  return (
    <section
      id={track.id}
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-purple text-brand-foreground shadow-soft">
            <track.icon className="size-5" />
          </span>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-purple-text">
              {track.level}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {track.name} course
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {track.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-muted px-3 py-1 font-medium text-muted-foreground">
            {track.lessons.length} lessons
          </span>
          <Link
            href={`/learn/${track.lessons[0].slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-brand px-3 py-1.5 font-semibold text-brand-foreground shadow-glow transition hover:opacity-90"
          >
            Start course
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {track.modules.map((module) => {
          const lessons = lessonsInModule(track, module);

          if (lessons.length === 0) return null;

          return (
            <div key={module}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  {module}
                </h3>
                <span className="text-xs text-muted-foreground">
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
                      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:border-brand-purple/30 hover:shadow-soft"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-lavender/50">
                          <Icon className="size-4 text-brand-purple-text" />
                        </span>

                        <span className="rounded-lg bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                          Lesson {String(lesson.order).padStart(2, "0")}
                        </span>
                      </div>

                      <h4 className="mt-3 text-base font-bold tracking-tight text-foreground">
                        {lesson.title}
                      </h4>

                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {lesson.summary}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="size-3.5" />
                          {lesson.readTime}
                        </span>

                        <span className="inline-flex items-center gap-1 font-semibold text-brand-purple-text">
                          Read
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
  );
}
