import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Crown,
  Medal,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";

import { getMe } from "@/services/getme";
import { getRankings } from "@/services/rankingsApi";
import type { RankingsData, RankingEntry } from "@/utils/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Rankings | MiniCoders",
  description:
    "See the top coders ranked by the number of problems they solved.",
};

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return initials || "?";
}

function formatLastSolved(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

const PODIUM_STYLE: Record<
  number,
  {
    surface: string;
    ring: string;
    medallion: string;
    avatar: string;
    label: string;
    order: string;
  }
> = {
  1: {
    surface: "border-brand-yellow bg-brand-yellow/10",
    ring: "ring-brand-yellow/40",
    medallion: "bg-brand-yellow text-on-accent",
    avatar: "bg-brand-yellow/25 text-foreground ring-brand-yellow/50",
    label: "Champion",
    order: "lg:order-2",
  },
  2: {
    surface: "border-border bg-card",
    ring: "ring-border",
    medallion: "bg-brand-lavender text-brand-purple-text",
    avatar: "bg-brand-lavender/70 text-brand-purple-text ring-brand-purple/30",
    label: "Runner-up",
    order: "lg:order-1",
  },
  3: {
    surface: "border-brand-orange/40 bg-brand-orange/10",
    ring: "ring-brand-orange/30",
    medallion: "bg-brand-orange/20 text-accent-text",
    avatar: "bg-brand-orange/20 text-accent-text ring-brand-orange/35",
    label: "Third place",
    order: "lg:order-3",
  },
};

function Avatar({
  entry,
  className,
}: {
  entry: RankingEntry;
  className?: string;
}) {
  const hasImage = Boolean(entry.imageUrl);

  if (hasImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={entry.imageUrl}
        alt=""
        referrerPolicy="no-referrer"
        className={cn(
          "size-11 shrink-0 rounded-full object-cover ring-2",
          className,
        )}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ring-2",
        className,
      )}
      aria-hidden="true"
    >
      {getInitials(entry.name)}
    </span>
  );
}

function PodiumCard({
  entry,
  topSolved,
  isMe,
}: {
  entry: RankingEntry;
  topSolved: number;
  isMe: boolean;
}) {
  const style = PODIUM_STYLE[entry.rank];

  return (
    <article
      className={cn(
        "relative flex flex-col rounded-[1.75rem] border-2 p-5 sm:p-6",
        style.surface,
        style.order,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {style.label}
        </span>
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-full",
            style.medallion,
          )}
        >
          {entry.rank === 1 ? (
            <Crown className="size-5" />
          ) : (
            <Medal className="size-5" />
          )}
        </span>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <Avatar
          entry={entry}
          className={cn("size-12 text-base ring-2", style.avatar)}
        />
        <div className="min-w-0">
          <p className="truncate font-heading text-lg font-extrabold leading-tight tracking-tight text-foreground">
            {entry.name || "Coder"}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            Rank #{entry.rank}
            {isMe ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                You
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between gap-3">
        <div>
          <p className="font-heading text-4xl font-extrabold leading-none tracking-tight text-foreground">
            {entry.solvedCount}
          </p>
          <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            solved
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <div className="h-2 overflow-hidden rounded-full bg-background/70">
            <div
              className={cn(
                "h-full rounded-full",
                entry.rank === 1
                  ? "bg-brand-yellow"
                  : entry.rank === 2
                    ? "bg-brand-purple"
                    : "bg-brand-orange",
              )}
              style={{
                width: `${Math.max((entry.solvedCount / topSolved) * 100, 10)}%`,
              }}
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <CalendarCheck className="size-3" />
            {formatLastSolved(entry.lastSolvedAt)}
          </p>
        </div>
      </div>
    </article>
  );
}

function RankingRow({
  entry,
  topSolved,
  isMe,
}: {
  entry: RankingEntry;
  topSolved: number;
  isMe: boolean;
}) {
  return (
    <li
      className={cn(
        "grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 sm:grid-cols-[48px_minmax(0,1fr)_minmax(120px,0.7fr)_88px] sm:gap-4 sm:px-5",
        isMe && "bg-brand-lavender/25",
      )}
    >
      <span className="font-heading text-base font-extrabold tabular-nums text-muted-foreground">
        {entry.rank}
      </span>

      <div className="flex min-w-0 items-center gap-3">
        <Avatar
          entry={entry}
          className="bg-muted text-muted-foreground ring-border"
        />
        <div className="min-w-0">
          <p className="flex items-center gap-2 truncate text-sm font-bold text-foreground">
            <span className="truncate">{entry.name || "Coder"}</span>
            {isMe ? (
              <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                You
              </span>
            ) : null}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            Last solved {formatLastSolved(entry.lastSolvedAt)}
          </p>
        </div>
      </div>

      <div className="hidden items-center gap-3 sm:flex">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-brand-purple"
            style={{
              width: `${Math.max((entry.solvedCount / topSolved) * 100, 6)}%`,
            }}
          />
        </div>
      </div>

      <div className="text-right">
        <p className="font-heading text-lg font-extrabold tabular-nums text-foreground">
          {entry.solvedCount}
        </p>
        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
          solved
        </p>
      </div>
    </li>
  );
}

function RankingsShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-background text-foreground">{children}</main>
  );
}

function RankingsSkeleton() {
  return (
    <RankingsShell>
      <div className="bg-banner px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="h-6 w-32 animate-pulse rounded-lg bg-banner-foreground/10" />
          <div className="h-12 w-2/3 max-w-md animate-pulse rounded-xl bg-banner-foreground/10" />
          <div className="h-4 w-1/2 max-w-sm animate-pulse rounded-lg bg-banner-foreground/10" />
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-[1.75rem] bg-muted/60"
            />
          ))}
        </div>
        <div className="mt-6 space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-xl bg-muted/60"
            />
          ))}
        </div>
      </div>
    </RankingsShell>
  );
}

export default function RankingsPage() {
  return (
    <Suspense fallback={<RankingsSkeleton />}>
      <RankingsContent />
    </Suspense>
  );
}

async function RankingsContent() {
  let data: RankingsData | null = null;
  let errorMessage: string | null = null;

  const [rankingsResult, me] = await Promise.all([
    getRankings().then(
      (value) => ({ data: value, error: null as string | null }),
      (error: unknown) => ({
        data: null,
        error:
          error instanceof Error ? error.message : "Failed to load rankings",
      }),
    ),
    getMe().catch(() => null),
  ]);

  data = rankingsResult.data;
  errorMessage = rankingsResult.error;

  if (errorMessage || !data) {
    return (
      <RankingsShell>
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="rounded-[1.75rem] border-2 border-border bg-card px-6 py-20 text-center">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Trophy className="size-7" />
            </span>
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
              Rankings are unavailable
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMessage ?? "Please try again later."}
            </p>
          </div>
        </div>
      </RankingsShell>
    );
  }

  const { rankings, totalParticipants } = data;
  const topSolved = rankings[0]?.solvedCount ?? 1;
  const meId = me?.success ? me.data.id : null;
  const myEntry = meId
    ? (rankings.find((entry) => entry.userId === meId) ?? null)
    : null;

  const podium =
    rankings.length >= 3
      ? [rankings[1], rankings[0], rankings[2]]
      : rankings.slice(0, 3);
  const rest = rankings.length >= 3 ? rankings.slice(3) : [];

  return (
    <RankingsShell>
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

        <div className="relative mx-auto max-w-5xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
                <Sparkles className="size-3.5" />
                All-time leaderboard
              </span>

              <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
                The hall of
                <br />
                <span className="text-banner-accent">MiniCoders.</span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-7 text-banner-foreground/80 sm:text-base">
                Coders are ranked by the number of challenges they have solved.
                Every accepted solution counts once, so solving more challenges
                is the way up.
              </p>

              {me ? (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-banner-foreground/20 bg-banner-foreground/5 px-3.5 py-1.5 text-xs font-semibold text-banner-foreground/85">
                  {myEntry ? (
                    <>
                      <Trophy className="size-3.5 text-banner-accent" />
                      You are ranked #{myEntry.rank} with{" "}
                      {myEntry.solvedCount} solved
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-3.5 text-banner-accent" />
                      Solve a challenge to join the leaderboard
                    </>
                  )}
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 gap-3">
              <div className="rounded-2xl border-2 border-banner-foreground/20 bg-banner-foreground/5 px-5 py-4">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-banner-foreground/60">
                  <Users className="size-3.5" />
                  Coders ranked
                </p>
                <p className="mt-1.5 font-heading text-3xl font-extrabold leading-none text-banner-foreground">
                  {totalParticipants}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-banner-accent/60 bg-banner-foreground/5 px-5 py-4">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-banner-accent">
                  <Crown className="size-3.5" />
                  Top score
                </p>
                <p className="mt-1.5 font-heading text-3xl font-extrabold leading-none text-banner-foreground">
                  {rankings[0]?.solvedCount ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {rankings.length === 0 ? (
          <div className="rounded-[1.75rem] border-2 border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-lavender/50 text-brand-purple-text">
              <Trophy className="size-7" />
            </span>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
              No rankings yet
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Be the first to solve a challenge and claim the top spot.
            </p>
            <Link
              href="/problems"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-brand-purple bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90"
            >
              Solve a challenge
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Podium */}
            <section aria-labelledby="podium-heading">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
                    01 — Top coders
                  </p>
                  <h2
                    id="podium-heading"
                    className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
                  >
                    Leading the pack
                  </h2>
                </div>
                <p className="text-xs font-semibold text-muted-foreground">
                  Last solved dates are shown in your local time
                </p>
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                {podium.map((entry) => (
                  <PodiumCard
                    key={entry.userId}
                    entry={entry}
                    topSolved={topSolved}
                    isMe={entry.userId === meId}
                  />
                ))}
              </div>
            </section>

            {/* Full board */}
            {rest.length > 0 ? (
              <section className="mt-10" aria-labelledby="board-heading">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <h2
                    id="board-heading"
                    className="font-heading text-2xl font-extrabold tracking-tight text-foreground"
                  >
                    Everyone else on the board
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Users className="size-3.5" />
                    {totalParticipants}{" "}
                    {totalParticipants === 1 ? "participant" : "participants"}
                  </span>
                </div>

                <div className="overflow-hidden rounded-[1.75rem] border-2 border-border bg-card">
                  <div className="hidden grid-cols-[48px_minmax(0,1fr)_minmax(120px,0.7fr)_88px] items-center gap-4 border-b border-border bg-muted/40 px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground sm:grid">
                    <span>Rank</span>
                    <span>Coder</span>
                    <span>Progress</span>
                    <span className="text-right">Solved</span>
                  </div>
                  <ul className="divide-y divide-border">
                    {rest.map((entry) => (
                      <RankingRow
                        key={entry.userId}
                        entry={entry}
                        topSolved={topSolved}
                        isMe={entry.userId === meId}
                      />
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}

            {/* How it works */}
            <section className="mt-10 grid gap-px overflow-hidden rounded-[1.75rem] border-2 border-border bg-border sm:grid-cols-3">
              {[
                {
                  icon: CheckCircle2,
                  title: "Accepted counts once",
                  text: "Re-solving a challenge you already solved does not add a second point to your total.",
                },
                {
                  icon: Trophy,
                  title: "More solved, higher rank",
                  text: "Your position is based on how many different challenges you have solved.",
                },
                {
                  icon: CalendarCheck,
                  title: "Ties go to first",
                  text: "If two coders solved the same number of challenges, whoever reached that total first ranks higher.",
                },
              ].map((item) => (
                <div key={item.title} className="bg-card p-5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-brand-lavender/50 text-brand-purple-text">
                    <item.icon className="size-4" />
                  </span>
                  <h3 className="mt-3 font-heading text-base font-extrabold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {item.text}
                  </p>
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </RankingsShell>
  );
}
