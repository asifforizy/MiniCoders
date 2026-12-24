import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Layers,
  Sparkles,
} from "lucide-react";

import {
  CourseCurriculum,
  CourseStartButton,
  type CurriculumTrack,
} from "@/components/learn/curriculum-map";
import {
  getTrackById,
  lessonsInModule,
  tracks,
  type LessonBlock,
  type TrackId,
} from "@/lib/learn";

type CoursePageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return tracks.map((track) => ({ id: track.id }));
}

export async function generateMetadata({
  params,
}: CoursePageProps): Promise<Metadata> {
  const { id } = await params;
  const track = getTrackById(id as TrackId);

  if (!track) return { title: "Course not found | MiniCoders" };

  return {
    title: `${track.name} course | MiniCoders`,
    description: track.description,
  };
}

type CodeBlock = Extract<LessonBlock, { type: "code" }>;

function toCurriculumTrack(track: NonNullable<ReturnType<typeof getTrackById>>): CurriculumTrack {
  return {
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
  };
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { id } = await params;
  const track = getTrackById(id as TrackId);

  if (!track) notFound();

  const Icon = track.icon;
  const firstLesson = track.lessons[0];
  const firstCode =
    (firstLesson.blocks.find(
      (block): block is CodeBlock => block.type === "code",
    ) as CodeBlock | undefined) ?? null;
  const chapters = track.modules.length;
  const minutes = track.lessons.reduce(
    (total, lesson) => total + (parseInt(lesson.readTime, 10) || 0),
    0,
  );
  const curriculum = toCurriculumTrack(track);

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Course intro hero */}
      <section className="relative overflow-hidden bg-banner text-banner-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--banner-foreground) 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 sm:pb-20">
          <Link
            href="/learn"
            className="inline-flex items-center gap-2 text-sm font-semibold text-banner-foreground/65 transition-colors hover:text-banner-accent"
          >
            <ArrowLeft className="size-4" />
            All courses
          </Link>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
                <Icon className="size-3.5" />
                {track.level}
              </span>

              <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
                {track.name}
              </h1>
              <p className="mt-2 text-base font-semibold text-banner-accent sm:text-lg">
                {track.tagline}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-7 text-banner-foreground/80 sm:text-base">
                {track.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-banner-foreground/75">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="size-3.5 text-banner-accent" />
                  {track.lessons.length} lessons
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="size-3.5 text-banner-accent" />
                  {chapters} chapters
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-banner-accent" />
                  about {minutes} min of reading
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <CourseStartButton
                  lessons={track.lessons.map((lesson) => ({
                    slug: lesson.slug,
                    title: lesson.title,
                  }))}
                />
                <Link
                  href="#curriculum"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-banner-foreground/80 transition-colors hover:text-banner-accent"
                >
                  View curriculum
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            {/* Language code preview */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rotate-[1.5deg] rounded-[2rem] border-2 border-banner-foreground/15 bg-banner-foreground/5"
              />
              <div className="relative overflow-hidden rounded-2xl border-2 border-code-foreground/20 bg-code-surface shadow-[8px_8px_0_0_var(--brand-purple)]">
                <div className="flex items-center justify-between border-b border-code-foreground/10 px-4 py-3">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-brand-orange" />
                    <span className="size-2.5 rounded-full bg-brand-yellow" />
                    <span className="size-2.5 rounded-full bg-success" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-code-foreground/55">
                    {track.fileName}
                  </span>
                </div>

                <pre className="overflow-x-auto px-4 py-5 font-mono text-[12px] leading-7 text-code-foreground sm:text-[13px]">
                  <code>{firstCode?.code ?? `// Start learning ${track.name}`}</code>
                </pre>

                {firstCode?.output && (
                  <div className="border-t border-code-foreground/10 bg-code-foreground/5 px-4 py-3">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-code-foreground/50">
                      Output
                    </p>
                    <pre className="mt-1 font-mono text-[13px] leading-6 text-brand-yellow">
                      <code>{firstCode.output}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 sm:py-16">
        {/* Learning objectives */}
        <section className="grid gap-5 lg:grid-cols-[1fr_1fr]" aria-labelledby="objectives-heading">
          <div className="rounded-[1.75rem] border-2 border-border bg-card p-6 sm:p-7">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent-text">
              Course goals
            </p>
            <h2
              id="objectives-heading"
              className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
            >
              What you will learn
            </h2>
            <ul className="mt-5 space-y-3">
              {track.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-muted text-success">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  <span className="text-sm font-semibold leading-6 text-foreground">
                    {highlight}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-dashed border-border pt-4 text-sm leading-6 text-muted-foreground">
              Every lesson ends with a short practice task. Mark lessons
              complete as you go and your progress is saved in this browser.
            </p>
          </div>

          <div className="rounded-[1.75rem] border-2 border-border bg-card p-6 sm:p-7">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
              Course at a glance
            </p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {chapters} chapters, {track.lessons.length} lessons
            </h2>
            <ol className="mt-5 space-y-2.5">
              {track.modules.map((module, index) => (
                <li
                  key={module}
                  className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 px-3 py-2.5"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-lavender/50 font-mono text-[11px] font-extrabold text-brand-purple-text">
                    {index + 1}
                  </span>
                  <span className="flex-1 text-sm font-semibold text-foreground">
                    {module}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {lessonsInModule(track, module).length} lessons
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Curriculum */}
        <section id="curriculum" className="scroll-mt-24" aria-labelledby="curriculum-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
                Course curriculum
              </p>
              <h2
                id="curriculum-heading"
                className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
              >
                Follow the path, lesson by lesson
              </h2>
            </div>
            <Link
              href={`/learn/${firstLesson.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple-text transition-colors hover:text-foreground"
            >
              Open first lesson
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-7">
            <CourseCurriculum track={curriculum} />
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-start justify-between gap-5 rounded-[1.75rem] border-2 border-border bg-banner-warm px-6 py-8 text-banner-foreground sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-banner-accent">
              <Sparkles className="mr-1.5 inline size-3.5" />
              Keep going
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ready for the next step in {track.name}?
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-6 text-banner-foreground/70">
              {firstLesson.title} is a great place to begin if you are new, or
              pick up the next unfinished lesson from the curriculum above.
            </p>
          </div>
          <CourseStartButton
            lessons={track.lessons.map((lesson) => ({
              slug: lesson.slug,
              title: lesson.title,
            }))}
          />
        </section>
      </div>
    </main>
  );
}
