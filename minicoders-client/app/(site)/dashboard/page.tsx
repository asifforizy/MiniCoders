import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Gamepad2,
  ListChecks,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

import { DifficultyBadge } from "@/components/problems/difficulty";
import { getMe } from "@/services/getme";
import { getRankings } from "@/services/rankingsApi";
import { getMyProgress } from "@/services/submissionsApi";
import type { UserProgress } from "@/utils/types";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardEntry />
    </Suspense>
  );
}

/**
 * `/dashboard` is the generic entry point used by the navbar and footer.
 * Admins are sent to their own console, learners stay here.
 */
async function DashboardEntry() {
  const user = await getMe();

  if (!user.success) {
    redirect("/login");
  }

  if (user.data.role === "SUPER_ADMIN") {
    redirect("/super-admin/dashboard");
  }

  if (user.data.role === "ADMIN") {
    redirect("/admin/dashboard");
  }

  const [progress, rankings] = await Promise.all([
    getMyProgress().catch(() => null),
    getRankings().catch(() => null),
  ]);

  const myRank = rankings?.rankings.find(
    (entry) => entry.userId === user.data.id,
  );
  const name = user.data.kids?.name || user.data.name || "Coder";

  return (
    <KidDashboard
      name={name}
      progress={progress}
      rank={myRank?.rank ?? null}
      totalParticipants={rankings?.totalParticipants ?? null}
    />
  );
}

type KidDashboardProps = {
  name: string;
  progress: UserProgress | null;
  rank: number | null;
  totalParticipants: number | null;
};

function formatDate(value: string | null) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function KidDashboard({
  name,
  progress,
  rank,
  totalParticipants,
}: KidDashboardProps) {
  const solved = progress?.totals.solved ?? 0;
  const attempts = progress?.totals.attempts ?? 0;
  const completion = Math.round(progress?.totals.completion ?? 0);
  const totalPublished = progress?.totals.totalPublished ?? 0;

  const solvedProblems = (progress?.problems ?? [])
    .filter((item) => item.solved)
    .sort((a, b) => {
      const aTime = a.solvedAt ? new Date(a.solvedAt).getTime() : 0;
      const bTime = b.solvedAt ? new Date(b.solvedAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, 6);

  const shortcuts = [
    {
      label: "Solve a challenge",
      description: "Pick a problem and earn points.",
      href: "/problems",
      icon: ListChecks,
    },
    {
      label: "Continue learning",
      description: "Read a lesson and try the examples.",
      href: "/learn",
      icon: BookOpen,
    },
    {
      label: "Play a game",
      description: "Practice coding through play.",
      href: "/games",
      icon: Gamepad2,
    },
    {
      label: "See rankings",
      description: "Check where you stand on the board.",
      href: "/rankings",
      icon: Trophy,
    },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero */}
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

        <div className="relative mx-auto max-w-5xl px-4 pb-10 pt-10 sm:px-6 sm:pb-14 sm:pt-14">
          <span className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
            <Sparkles className="size-3.5" />
            Your dashboard
          </span>

          <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
            Hi, <span className="text-banner-accent">{name}.</span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-banner-foreground/80 sm:text-base">
            Here is your progress so far. Every challenge you solve makes you
            faster — keep going!
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/problems"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-banner-accent bg-brand-yellow px-5 py-2.5 text-sm font-bold text-on-accent transition hover:opacity-90"
            >
              <Target className="size-4" />
              {solved > 0 ? "Solve another challenge" : "Start your first challenge"}
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-banner-foreground/20 px-5 py-2.5 text-sm font-bold text-banner-foreground transition hover:border-banner-foreground/40"
            >
              Continue learning
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Stats */}
        <section aria-labelledby="stats-heading">
          <h2
            id="stats-heading"
            className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text"
          >
            01 — Your record
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[1.5rem] border-2 border-border bg-card p-5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-success-muted text-success">
                <CheckCircle2 className="size-4" />
              </span>
              <p className="mt-4 font-heading text-4xl font-extrabold leading-none tracking-tight text-foreground">
                {solved}
              </p>
              <p className="mt-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Challenges solved
              </p>
            </div>

            <div className="rounded-[1.5rem] border-2 border-border bg-card p-5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-lavender/50 text-brand-purple-text">
                <ListChecks className="size-4" />
              </span>
              <p className="mt-4 font-heading text-4xl font-extrabold leading-none tracking-tight text-foreground">
                {attempts}
              </p>
              <p className="mt-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Total attempts
              </p>
            </div>

            <div className="rounded-[1.5rem] border-2 border-border bg-card p-5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-warning-muted text-warning">
                <Target className="size-4" />
              </span>
              <p className="mt-4 font-heading text-4xl font-extrabold leading-none tracking-tight text-foreground">
                {completion}%
              </p>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-brand-purple"
                  style={{ width: `${completion}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Completion
              </p>
            </div>

            <div className="rounded-[1.5rem] border-2 border-border bg-banner-cool p-5 text-banner-foreground">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-lavender/70 text-banner-accent">
                <Trophy className="size-4" />
              </span>
              <p className="mt-4 font-heading text-4xl font-extrabold leading-none tracking-tight">
                {rank ? `#${rank}` : "—"}
              </p>
              <p className="mt-1.5 text-xs font-bold uppercase tracking-wide text-banner-foreground/60">
                {rank && totalParticipants
                  ? `Rank out of ${totalParticipants} coders`
                  : "Not ranked yet"}
              </p>
            </div>
          </div>

          {totalPublished > 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              You have solved {solved} of {totalPublished} published challenges.
            </p>
          ) : null}
        </section>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Solved challenges */}
          <section aria-labelledby="solved-heading">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
                  02 — Solved challenges
                </p>
                <h2
                  id="solved-heading"
                  className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
                >
                  Challenges you have beaten
                </h2>
              </div>
              {solvedProblems.length > 0 ? (
                <Link
                  href="/problems"
                  className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-purple-text transition hover:text-foreground"
                >
                  All challenges
                  <ChevronRight className="size-4" />
                </Link>
              ) : null}
            </div>

            {solvedProblems.length === 0 ? (
              <div className="mt-4 rounded-[1.75rem] border-2 border-dashed border-border bg-card px-6 py-12 text-center">
                <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-brand-lavender/50 text-brand-purple-text">
                  <Target className="size-6" />
                </span>
                <h3 className="font-heading text-xl font-extrabold tracking-tight text-foreground">
                  No solved challenges yet
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                  Pick an easy challenge from the board and submit your first
                  solution. It will show up here.
                </p>
                <Link
                  href="/problems"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-brand-purple bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90"
                >
                  Browse challenges
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {solvedProblems.map((item) => {
                  const solvedOn = formatDate(item.solvedAt);

                  return (
                    <li key={item.problem.id}>
                      <Link
                        href={`/problems/${item.problem.slug}`}
                        className="group flex items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3.5 transition hover:border-brand-purple/50 hover:bg-muted/30"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success text-background">
                          <CheckCircle2 className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-heading text-sm font-extrabold tracking-tight text-foreground transition-colors group-hover:text-brand-purple-text">
                            {item.problem.title}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {item.attempts}{" "}
                            {item.attempts === 1 ? "attempt" : "attempts"}
                            {solvedOn ? ` · solved ${solvedOn}` : ""}
                          </p>
                        </div>
                        <DifficultyBadge
                          difficulty={item.problem.difficulty}
                          className="hidden sm:inline-flex"
                        />
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Shortcuts */}
          <section aria-labelledby="next-heading">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
              03 — What next?
            </p>
            <h2
              id="next-heading"
              className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
            >
              Jump back in
            </h2>

            <div className="mt-4 space-y-2.5">
              {shortcuts.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-3.5 rounded-2xl border-2 border-border bg-card p-4 transition hover:border-brand-purple/50 hover:bg-muted/30"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-lavender/50 text-brand-purple-text">
                    <item.icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading text-sm font-extrabold tracking-tight text-foreground group-hover:text-brand-purple-text">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <main className="min-h-screen bg-background">
      <div className="bg-banner px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="h-6 w-32 animate-pulse rounded-lg bg-banner-foreground/10" />
          <div className="h-12 w-64 animate-pulse rounded-xl bg-banner-foreground/10" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded-lg bg-banner-foreground/10" />
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-[1.5rem] bg-muted/60"
            />
          ))}
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-[1.75rem] bg-muted/60" />
          <div className="h-64 animate-pulse rounded-[1.75rem] bg-muted/60" />
        </div>
      </div>
    </main>
  );
}
