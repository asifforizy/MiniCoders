import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contests | MiniCoders",
  description:
    "Live coding contests are coming soon to MiniCoders. Practise now with challenges and climb the leaderboard.",
};

const teasers = [
  {
    icon: Zap,
    title: "Live contests",
    text: "Timed rounds where you solve as many challenges as you can before the clock runs out.",
    surface: "bg-brand-orange/10 border-brand-orange/30",
    iconWrap: "bg-brand-orange/20 text-accent-text",
  },
  {
    icon: BarChart3,
    title: "Contest leaderboards",
    text: "See how you placed in each round and compare your solve times with other coders.",
    surface: "bg-brand-lavender/40 border-brand-purple/25",
    iconWrap: "bg-brand-lavender text-brand-purple-text",
  },
  {
    icon: TrendingUp,
    title: "Rating growth",
    text: "Track how your rating changes after every contest as your skills improve.",
    surface: "bg-brand-yellow/10 border-brand-yellow/40",
    iconWrap: "bg-brand-yellow/25 text-accent-text",
  },
];

export default function ContestsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <section className="relative overflow-hidden bg-banner-warm text-banner-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--banner-foreground) 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-lg border border-banner-accent/50 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
              <CalendarClock className="size-3.5" />
              In development
            </span>

            <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
              Contests are on
              <br />
              <span className="text-banner-accent">their way.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-banner-foreground/80 sm:text-base">
              We are building a contest arena where you can race the clock,
              solve real challenges and watch your rating grow. Until it opens,
              the challenge board is the best place to practise.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/problems"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-banner-accent bg-brand-yellow px-5 py-2.5 text-sm font-bold text-on-accent transition hover:opacity-90"
              >
                <Target className="size-4" />
                Practise challenges
              </Link>
              <Link
                href="/rankings"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-banner-foreground/20 px-5 py-2.5 text-sm font-bold text-banner-foreground transition hover:border-banner-foreground/40"
              >
                <Trophy className="size-4" />
                See the rankings
              </Link>
            </div>
          </div>

          {/* Code teaser window */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-3 hidden rotate-[1.5deg] rounded-[2rem] border-2 border-banner-foreground/15 bg-banner-foreground/5 sm:block"
            />
            <div className="relative overflow-hidden rounded-2xl border-2 border-code-foreground/20 bg-code-surface shadow-[8px_8px_0_0_var(--brand-purple)]">
              <div className="flex items-center justify-between border-b border-code-foreground/10 bg-code-foreground/[0.03] px-4 py-3">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-brand-orange" />
                  <span className="size-2.5 rounded-full bg-brand-yellow" />
                  <span className="size-2.5 rounded-full bg-success" />
                </span>
                <span className="font-mono text-[11px] font-semibold text-code-foreground/55">
                  contest.ts
                </span>
              </div>

              <pre className="overflow-x-auto px-4 py-5 font-mono text-[12px] leading-7 text-code-foreground sm:text-[13px]">
                <code>
                  <span className="text-brand-purple-text">function</span>{" "}
                  <span className="text-code-foreground">startContest</span>
                  <span className="text-code-foreground/60">() {"{"}</span>
                  {"\n"}
                  {"  "}
                  <span className="text-code-foreground/50">
                    {"// the arena is being built"}
                  </span>
                  {"\n"}
                  {"  "}
                  <span className="text-brand-purple-text">return</span>{" "}
                  <span className="text-code-foreground">createContest</span>
                  <span className="text-code-foreground/60">({"{"}</span>
                  {"\n"}
                  {"    "}
                  <span className="text-brand-yellow">status</span>
                  <span className="text-code-foreground/60">: </span>
                  <span className="text-brand-orange">
                    &quot;coming-soon&quot;
                  </span>
                  <span className="text-code-foreground/60">,</span>
                  {"\n"}
                  {"    "}
                  <span className="text-brand-yellow">live</span>
                  <span className="text-code-foreground/60">: </span>
                  <span className="text-brand-purple-text">false</span>
                  <span className="text-code-foreground/60">,</span>
                  {"\n"}
                  {"  "}
                  <span className="text-code-foreground/60">{"});"}</span>
                  {"\n"}
                  <span className="text-code-foreground/60">{"}"}</span>
                  <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-brand-yellow" />
                </code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {/* What to expect */}
        <section aria-labelledby="contest-plans-heading">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
            01 — What is coming
          </p>
          <h2
            id="contest-plans-heading"
            className="mt-2 max-w-xl font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            A real arena for real practice
          </h2>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {teasers.map(({ icon: Icon, title, text, surface, iconWrap }) => (
              <article
                key={title}
                className={`rounded-[1.75rem] border-2 p-6 ${surface}`}
              >
                <span
                  className={`flex size-11 items-center justify-center rounded-2xl ${iconWrap}`}
                >
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-extrabold tracking-tight text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {text}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* While you wait */}
        <section className="mt-12 overflow-hidden rounded-[1.75rem] border-2 border-border bg-card">
          <div className="grid gap-px bg-border md:grid-cols-2">
            <div className="bg-card p-6 sm:p-8">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-lavender/50 text-brand-purple-text">
                <Swords className="size-5" />
              </span>
              <h2 className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-foreground">
                Sharpen your skills today
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Every challenge you solve now makes you faster when contests go
                live. Pick a level, write code and get instant judge feedback.
              </p>
              <Link
                href="/problems"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-brand-purple bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90"
              >
                Open the challenge board
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="bg-card p-6 sm:p-8">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-yellow/20 text-accent-text">
                <Trophy className="size-5" />
              </span>
              <h2 className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-foreground">
                Follow the leaderboard
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Rankings are live right now. See who is leading, how many
                challenges they have solved and where you stand.
              </p>
              <Link
                href="/rankings"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-border px-4 py-2.5 text-sm font-bold text-foreground transition hover:bg-muted"
              >
                View rankings
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Contest features are still being designed. Rules, schedule and rating
          details will be announced here when they are ready.
        </p>
      </div>
    </main>
  );
}
