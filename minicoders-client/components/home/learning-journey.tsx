import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";

import { getLessonBySlug, tracks } from "@/lib/learn";

import { Reveal } from "./reveal";
import { SectionTag } from "./section-tag";

const MILESTONE_SLUGS = [
  "python-introduction",
  "variables",
  "conditional-statements",
  "lists",
] as const;

const SNIPPETS: Record<string, string> = {
  "python-introduction": 'print("Hello, MiniCoder!")',
  variables: 'name = "Mia"  # remember it',
  "conditional-statements": "if score > 10:  level_up()",
  lists: "coins.append(10)",
};

export function LearningJourney() {
  const lessons = MILESTONE_SLUGS.map((slug) => getLessonBySlug(slug)).filter(
    (lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson),
  );

  return (
    <section
      id="journey"
      className="relative overflow-hidden border-t-2 border-border bg-card/50 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <SectionTag index="02">The learning path</SectionTag>
          <h2 className="mt-5 font-heading text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl">
            A winding road from
            <span className="text-brand-purple-text"> first print </span>
            to real code.
          </h2>
          <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">
            Short lessons build on each other. Start with one line of Python,
            then add decisions, loops and data until you are ready to pick a
            language and keep going.
          </p>
        </div>

        <div className="relative mt-16">
          {/* Winding road on desktop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-1/2 top-0 hidden h-full w-[300px] -translate-x-1/2 lg:block"
          >
            <path
              d="M160 30 C 292 160, 52 290, 160 430 C 292 580, 52 700, 160 850 C 214 920, 172 975, 160 995"
              fill="none"
              stroke="var(--brand-purple)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="2 11"
              opacity="0.45"
            />
          </svg>

          {/* Straight spine on mobile */}
          <div
            aria-hidden="true"
            className="absolute left-[26px] top-3 h-[calc(100%-1.5rem)] w-0.5 rounded bg-brand-purple/20 lg:hidden"
          />

          <ol className="relative space-y-9 lg:space-y-2">
            {lessons.map((lesson, index) => {
              const onLeft = index % 2 === 0;

              return (
                <li
                  key={lesson.slug}
                  className="relative grid grid-cols-[auto_1fr] items-center gap-x-5 lg:min-h-[168px] lg:grid-cols-[1fr_auto_1fr] lg:gap-x-0"
                >
                  {onLeft ? (
                    <MilestoneContent
                      className="order-2 lg:order-1 lg:pr-12 lg:text-right"
                      step={String(index + 1).padStart(2, "0")}
                      title={lesson.title}
                      text={lesson.summary}
                      href={`/learn/${lesson.slug}`}
                      snippet={SNIPPETS[lesson.slug]}
                      delay={index * 70}
                    />
                  ) : (
                    <span aria-hidden="true" className="hidden lg:order-1 lg:block" />
                  )}

                  <Reveal
                    delay={index * 70}
                    className="order-1 flex justify-center lg:order-2"
                  >
                    <span className="relative z-10 flex size-12 items-center justify-center rounded-full border-2 border-ink bg-brand-purple font-heading text-sm font-extrabold text-brand-foreground shadow-[3px_3px_0_0_var(--ink)] sm:size-[3.25rem]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </Reveal>

                  {onLeft ? (
                    <span aria-hidden="true" className="hidden lg:order-3 lg:block" />
                  ) : (
                    <MilestoneContent
                      className="order-2 lg:order-3 lg:pl-12"
                      step={String(index + 1).padStart(2, "0")}
                      title={lesson.title}
                      text={lesson.summary}
                      href={`/learn/${lesson.slug}`}
                      snippet={SNIPPETS[lesson.slug]}
                      delay={index * 70}
                    />
                  )}
                </li>
              );
            })}

            {/* Final milestone: choose a language */}
            <li className="relative grid grid-cols-[auto_1fr] items-center gap-x-5 pt-2 lg:min-h-[190px] lg:grid-cols-[1fr_auto_1fr] lg:gap-x-0">
              <MilestoneContent
                className="order-2 lg:order-1 lg:pr-12 lg:text-right"
                step="05"
                title="Pick your language"
                text="Ready for more? Keep going in Python or jump into JavaScript, C and Java — each track starts from the basics."
                href="/learn"
                cta="Browse every course"
                delay={80}
              />
              <Reveal className="order-1 flex justify-center lg:order-2">
                <span className="relative z-10 flex size-12 items-center justify-center rounded-full border-2 border-ink bg-brand-yellow text-on-accent shadow-[3px_3px_0_0_var(--ink)] sm:size-[3.25rem]">
                  <Star className="size-5 fill-current" />
                </span>
              </Reveal>
              <Reveal
                delay={140}
                className="order-3 hidden lg:block lg:order-3 lg:pl-12"
              >
                <ul className="flex flex-wrap gap-2">
                  {tracks.map((track) => (
                    <li key={track.id}>
                      <Link
                        href={`/learn/${track.lessons[0].slug}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-card px-3 py-1.5 text-sm font-bold text-foreground shadow-[2px_2px_0_0_var(--brand-lavender)] transition-transform duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                      >
                        {track.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

function MilestoneContent({
  className,
  step,
  title,
  text,
  href,
  snippet,
  cta,
  delay,
}: {
  className?: string;
  step: string;
  title: string;
  text: string;
  href: string;
  snippet?: string;
  cta?: string;
  delay: number;
}) {
  return (
    <Reveal delay={delay} className={className}>
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-accent-text">
        Step {step}
      </p>
      <h3 className="mt-1 font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground lg:inline-block">
        {text}
      </p>
      {snippet && (
        <pre className="mt-3 inline-flex overflow-x-auto rounded-lg border-2 border-code-foreground/10 bg-code-surface px-3 py-1.5 font-mono text-[11px] text-code-foreground">
          <code>{snippet}</code>
        </pre>
      )}
      <div>
        <Link
          href={href}
          className="group mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple-text transition-colors hover:text-foreground"
        >
          {cta ?? "Open lesson"}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </Reveal>
  );
}
