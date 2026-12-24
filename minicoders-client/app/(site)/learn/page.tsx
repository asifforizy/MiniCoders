import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Layers,
  Sparkles,
} from "lucide-react";

import {
  ContinueLearning,
  type ProgressTrack,
} from "@/components/learn/progress";
import {
  CourseProgressInline,
  LearningRoadmap,
  type CurriculumTrack,
} from "@/components/learn/curriculum-map";
import {
  allLessons,
  lessonsInModule,
  tracks,
  type LessonBlock,
  type Track,
  type TrackId,
} from "@/lib/learn";

export const metadata: Metadata = {
  title: "Learn to code | MiniCoders",
  description:
    "Free beginner courses in Python, JavaScript, C and Java. Short lessons, clear examples and a practice task after every topic.",
};

const TRACK_STYLE: Record<
  TrackId,
  { label: string; badge: string; bar: string; icon: string }
> = {
  python: {
    label: "Python",
    badge: "border-info/30 bg-info-muted text-info",
    bar: "bg-info",
    icon: "bg-info-muted text-info",
  },
  javascript: {
    label: "JavaScript",
    badge: "border-warning/30 bg-warning-muted text-warning",
    bar: "bg-warning",
    icon: "bg-warning-muted text-warning",
  },
  c: {
    label: "C",
    badge: "border-brand-purple/30 bg-brand-lavender/50 text-brand-purple-text",
    bar: "bg-brand-purple",
    icon: "bg-brand-lavender/50 text-brand-purple-text",
  },
  java: {
    label: "Java",
    badge: "border-destructive/30 bg-destructive/10 text-destructive",
    bar: "bg-destructive",
    icon: "bg-destructive/10 text-destructive",
  },
};

type CodeBlock = Extract<LessonBlock, { type: "code" }>;

function firstCodeBlock(lesson: Track["lessons"][number]): CodeBlock | null {
  return (
    (lesson.blocks.find(
      (block): block is CodeBlock => block.type === "code",
    ) as CodeBlock | undefined) ?? null
  );
}

function totalMinutes(track: Track) {
  return track.lessons.reduce(
    (total, lesson) => total + (parseInt(lesson.readTime, 10) || 0),
    0,
  );
}

function toProgressTracks(): ProgressTrack[] {
  return tracks.map((track) => ({
    id: track.id,
    name: track.name,
    lessons: track.lessons.map((lesson) => ({
      slug: lesson.slug,
      title: lesson.title,
      order: lesson.order,
      readTime: lesson.readTime,
    })),
  }));
}

function toCurriculumTracks(): CurriculumTrack[] {
  return tracks.map((track) => ({
    id: track.id,
    name: track.name,
    chapters: track.modules
      .map((module) => ({
        name: module,
        lessons: lessonsInModule(track, module).map((lesson) => ({
          slug: lesson.slug,
          title: lesson.title,
          summary: lesson.summary,
          order: lesson.order,
          readTime: lesson.readTime,
        })),
      }))
      .filter((chapter) => chapter.lessons.length > 0),
  }));
}

export default function LearnPage() {
  const firstLesson = tracks[0].lessons[0];
  const heroCode = firstCodeBlock(firstLesson);
  const progressTracks = toProgressTracks();
  const curriculumTracks = toCurriculumTracks();

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Academy hero */}
      <section className="relative overflow-hidden bg-banner-cool text-banner-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--banner-foreground) 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
              <BookOpen className="size-3.5" />
              MiniCoders Academy
            </p>

            <h1 className="mt-6 font-heading text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-6xl">
              Your coding journey
              <span className="block text-banner-accent">starts here.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-banner-foreground/85 sm:text-lg">
              Learn real programming languages one clear step at a time. Every
              lesson explains an idea, shows a runnable example and gives you a
              small challenge to try yourself.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="#courses"
                className="group inline-flex items-center justify-center gap-2 rounded-xl border-2 border-on-accent bg-brand-yellow px-6 py-3.5 text-[15px] font-extrabold text-on-accent shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
              >
                Explore Courses
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href={`/learn/${firstLesson.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-banner-foreground/25 px-6 py-3.5 text-[15px] font-bold text-banner-foreground transition-colors hover:border-banner-accent hover:text-banner-accent"
              >
                Start with Python
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-banner-foreground/75">
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-banner-accent" />
                {tracks.length} languages
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-banner-accent" />
                {allLessons.length} step-by-step lessons
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-banner-accent" />
                Built for beginners
              </span>
            </div>
          </div>

          {/* Code window illustration */}
          <div className="relative hidden sm:block">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rotate-[1.5deg] rounded-[2rem] border-2 border-code-foreground/15 bg-code-foreground/5"
            />
            <div className="relative overflow-hidden rounded-2xl border-2 border-code-foreground/20 bg-code-surface shadow-[8px_8px_0_0_var(--brand-purple)]">
              <div className="flex items-center justify-between border-b border-code-foreground/10 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-brand-orange" />
                  <span className="size-2.5 rounded-full bg-brand-yellow" />
                  <span className="size-2.5 rounded-full bg-success" />
                </div>
                <span className="font-mono text-[11px] font-semibold text-code-foreground/55">
                  {tracks[0].fileName}
                </span>
              </div>

              <pre className="overflow-x-auto px-4 py-5 font-mono text-[13px] leading-7 text-code-foreground">
                <code>{heroCode?.code ?? 'print("Hello, MiniCoder!")'}</code>
              </pre>

              {heroCode?.output && (
                <div className="border-t border-code-foreground/10 bg-code-foreground/5 px-4 py-3">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-code-foreground/50">
                    Output
                  </p>
                  <pre className="mt-1 font-mono text-[13px] leading-6 text-brand-yellow">
                    <code>{heroCode.output}</code>
                  </pre>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 border-t border-code-foreground/10 px-4 py-3">
                {tracks.map((track) => (
                  <span
                    key={track.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-code-foreground/15 bg-code-foreground/5 px-2.5 py-1 font-mono text-[11px] font-semibold text-code-foreground/75"
                  >
                    <track.icon className="size-3.5 text-brand-yellow" />
                    {track.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:space-y-20 sm:px-6 sm:py-16">
        <ContinueLearning tracks={progressTracks} />

        {/* Choose your language */}
        <section id="courses" className="scroll-mt-24" aria-labelledby="courses-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-accent-text">
                01 — Choose your language
              </p>
              <h2
                id="courses-heading"
                className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
              >
                Pick a course and start building
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Start with Python if you are new to code. Move on to JavaScript
              for the web, or explore C and Java to see how programs run close
              to the machine.
            </p>
          </div>

          <div className="mt-10 space-y-14 sm:space-y-20">
            {tracks.map((track, index) => (
              <CourseShowcase
                key={track.id}
                track={track}
                index={index}
              />
            ))}
          </div>
        </section>

        {/* Learning journey */}
        <section id="journey" className="scroll-mt-24" aria-labelledby="journey-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-brand-purple-text">
                02 — Learning journey
              </p>
              <h2
                id="journey-heading"
                className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
              >
                A clear path through every chapter
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Each course is split into chapters of short lessons. Follow them
              in order, mark lessons complete and watch the path fill in.
            </p>
          </div>

          <div className="mt-8">
            <LearningRoadmap tracks={curriculumTracks} />
          </div>
        </section>

        {/* Closing call to action */}
        <section className="relative overflow-hidden rounded-[2rem] border-2 border-border bg-banner-warm px-6 py-10 text-banner-foreground sm:px-10 sm:py-12">
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
                Ready to begin?
              </p>
              <h2 className="mt-2 font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Write your first line of code today.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-banner-foreground/75">
                Start with a gentle introduction to Python, one small step at a
                time. No setup, no pressure.
              </p>
            </div>
            <Link
              href={`/learn/${firstLesson.slug}`}
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-on-accent bg-brand-yellow px-6 py-3.5 text-[15px] font-extrabold text-on-accent shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
            >
              <Sparkles className="size-4" />
              Start with Python
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function CourseShowcase({ track, index }: { track: Track; index: number }) {
  const style = TRACK_STYLE[track.id];
  const code = firstCodeBlock(track.lessons[0]);
  const chapters = track.modules;
  const minutes = totalMinutes(track);
  const flipped = index % 2 === 1;
  const Icon = track.icon;

  return (
    <article
      id={track.id}
      className="grid scroll-mt-24 items-center gap-7 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10"
    >
      <div className={flipped ? "lg:order-2" : ""}>
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${style.badge}`}
          >
            <Icon className="size-3.5" />
            {track.shortName}
          </span>
          <span className="font-mono text-xs font-bold text-muted-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <h3 className="mt-3 font-heading text-3xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-4xl">
          {track.name}
        </h3>
        <p className="mt-1.5 text-base font-semibold text-brand-purple-text">
          {track.tagline}
        </p>
        <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
          {track.description}
        </p>

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
          {track.highlights.map((highlight) => (
            <li
              key={highlight}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground"
            >
              <span className="flex size-4 items-center justify-center rounded-full bg-success-muted text-success">
                <Check className="size-2.5" strokeWidth={3} />
              </span>
              {highlight}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5" />
            {track.lessons.length} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="size-3.5" />
            {chapters.length} chapters
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" />
            about {minutes} min
          </span>
          <span>{track.level}</span>
          <CourseProgressInline lessons={track.lessons.map((lesson) => ({ slug: lesson.slug }))} />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href={`/learn/courses/${track.id}`}
            className="group inline-flex items-center gap-2 rounded-xl border-2 border-border bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
          >
            Explore {track.name} course
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href={`/learn/${track.lessons[0].slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple-text transition-colors hover:text-foreground"
          >
            Start lesson one
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Course visual */}
      <div className={`relative ${flipped ? "lg:order-1" : ""}`}>
        <div
          aria-hidden="true"
          className="absolute -inset-3 hidden rotate-[-1.5deg] rounded-[1.8rem] border-2 border-border bg-card sm:block"
        />
        <div className="relative overflow-hidden rounded-2xl border-2 border-border bg-code-surface text-code-foreground shadow-[7px_7px_0_0_var(--brand-lavender)]">
          <div className="flex items-center justify-between gap-3 border-b border-code-foreground/10 px-4 py-2.5">
            <span className="flex items-center gap-2">
              <span className={`flex size-7 items-center justify-center rounded-lg ${style.icon}`}>
                <Icon className="size-4" />
              </span>
              <span className="font-mono text-[11px] font-semibold text-code-foreground/70">
                {track.fileName}
              </span>
            </span>
            <span className={`h-1.5 w-12 rounded-full ${style.bar}`} />
          </div>

          <pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-6 text-code-foreground sm:text-[13px]">
            <code>{code?.code ?? `// ${track.name} practice`}</code>
          </pre>

          {code?.output && (
            <div className="border-t border-code-foreground/10 bg-code-foreground/5 px-4 py-2.5">
              <pre className="overflow-x-auto font-mono text-[12px] leading-6 text-brand-yellow">
                <code>{code.output}</code>
              </pre>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 border-t border-code-foreground/10 px-4 py-3">
            {chapters.map((chapter) => (
              <span
                key={chapter}
                className="rounded-md border border-code-foreground/15 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-code-foreground/65"
              >
                {chapter}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
