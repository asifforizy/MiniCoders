import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Coins,
  Crosshair,
  DoorOpen,
  Flag,
  Gem,
  KeyRound,
  Lightbulb,
  ListChecks,
  Lock,
  Map,
  MessageCircle,
  Play,
  Power,
  Shield,
  Sparkles,
  Square,
  Swords,
  Terminal,
  Trophy,
  Wand2,
  Zap,
} from "lucide-react";

import { getGameBySlug } from "@/services/gamesApi";
import type { GameDetail, GameDetailLevel } from "@/utils/types";

export const metadata: Metadata = {
  title: "Coding Adventure | MiniCoders",
  description:
    "Guide a hero or a rescue robot with real JavaScript commands.",
};

export default function GameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<GameDetailSkeleton />}>
      <GameDetailContent params={params} />
    </Suspense>
  );
}

async function GameDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let game: GameDetail | null = null;
  let errorMessage: string | null = null;

  try {
    game = await getGameBySlug(slug);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load the game";
  }

  if (errorMessage || !game) {
    return (
      <main className="min-h-screen bg-background px-3 py-10 text-foreground sm:px-5">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
            <AlertCircle className="mx-auto mb-3 size-9 text-destructive" />
            <h1 className="text-lg font-semibold">Unable to load this game</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMessage ?? "Something went wrong. Please try again."}
            </p>
            <Link
              href="/games"
              className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
            >
              Back to games
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const percent = game.totalLevels
    ? Math.round((game.completedLevels / game.totalLevels) * 100)
    : 0;
  const nextLevel =
    game.levels.find((level) => level.unlocked && !level.completed) ??
    game.levels.find((level) => level.unlocked) ??
    null;

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-3 py-8 text-foreground sm:px-5">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[48px_48px] opacity-20 [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_65%)]" />

      <div className="relative mx-auto max-w-6xl">
        <Link
          href="/games"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          All games
        </Link>

        <section className="mt-4 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="relative p-6 sm:p-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_50%)]" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div
                  className={`flex size-16 shrink-0 items-center justify-center rounded-2xl border ${
                    game.kind === "robot"
                      ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
                      : game.kind === "wizard"
                        ? "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400"
                        : game.kind === "warrior"
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                          : game.kind === "platformer"
                            ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {game.kind === "robot" ? (
                    <Bot className="size-8" />
                  ) : game.kind === "wizard" ? (
                    <Wand2 className="size-8" />
                  ) : game.kind === "warrior" ? (
                    <Crosshair className="size-8" />
                  ) : (
                    <Map className="size-8" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                      {game.title}
                    </h1>
                    {game.kind === "robot" ? (
                      <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-700 dark:text-cyan-300">
                        Logic puzzles
                      </span>
                    ) : game.kind === "wizard" ? (
                      <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                        Functions &amp; spells
                      </span>
                    ) : game.kind === "warrior" ? (
                      <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                        Shooter RPG
                      </span>
                    ) : game.kind === "platformer" ? (
                      <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                        Action platformer
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                    {game.tagline}
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                    {game.description}
                  </p>
                </div>
              </div>

              <div className="w-full shrink-0 rounded-2xl border border-border bg-background/70 p-4 sm:w-64">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Your progress</span>
                  <span className="text-muted-foreground">{percent}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-primary"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                    {game.completedLevels}/{game.totalLevels} levels
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="size-3.5 text-primary" />
                    {game.levels.reduce(
                      (total, level) => total + level.xpEarned,
                      0
                    )}{" "}
                    XP
                  </span>
                </div>
                {nextLevel ? (
                  <Link
                    href={`/games/${game.slug}/play/${nextLevel.slug}`}
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                  >
                    <Play className="size-4" />
                    {game.completedLevels > 0 ? "Continue" : "Start playing"}
                  </Link>
                ) : (
                  <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-center text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    Adventure complete!
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {!game.isAuthenticated ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
            <span>
              You are playing as a guest. Every level is open, but your XP will
              not be saved.
            </span>
            <Link href="/login" className="font-semibold underline underline-offset-2">
              Sign in
            </Link>
          </div>
        ) : null}

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Flag className="size-4 text-primary" />
                Levels
              </h2>
              <span className="text-xs text-muted-foreground">
                {game.totalLevels} total
              </span>
            </div>

            <div className="space-y-2.5">
              {game.levels.map((level) => (
                <LevelRow
                  key={level.id}
                  level={level}
                  gameSlug={game.slug}
                  kind={game.kind}
                />
              ))}
            </div>
          </section>

          <aside className="space-y-3">
            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Terminal className="size-4 text-primary" />
                How it works
              </h2>
              <ol className="mt-3 space-y-2.5 text-xs leading-5 text-muted-foreground">
                <li className="flex gap-2">
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                    1
                  </span>
                  Read the mission and the objectives.
                </li>
                <li className="flex gap-2">
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                    2
                  </span>
                  Write one command per line in the editor.
                </li>
                <li className="flex gap-2">
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                    3
                  </span>
                  Run your code and watch Mira move.
                </li>
                <li className="flex gap-2">
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                    4
                  </span>
                  Finish every objective, then reach the exit.
                </li>
              </ol>
            </section>

            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Trophy className="size-4 text-amber-500" />
                Rewards
              </h2>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Each level gives XP for the first clear. Collected coins,
                energy cores and treasures also add bonus points to your score.
                Replay any level to improve your best score.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {game.levels.map((level) => (
                  <span
                    key={level.id}
                    className="rounded-full border border-border bg-muted/50 px-2 py-1 text-[10px] font-medium text-muted-foreground"
                  >
                    L{level.order}: {level.xpReward} XP
                  </span>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Lightbulb className="size-4 text-primary" />
                Tip
              </h2>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Plan the route before you run. Fewer steps means a higher score,
                and the run log shows exactly where your character got blocked.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function LevelRow({
  level,
  gameSlug,
  kind,
}: {
  level: GameDetailLevel;
  gameSlug: string;
  kind: GameDetail["kind"];
}) {
  const robotObjectives = [
    (level.objectives.cores ?? 0) > 0
      ? {
          icon: Zap,
          label: `${level.objectives.cores} core${
            level.objectives.cores === 1 ? "" : "s"
          }`,
        }
      : null,
    (level.objectives.switches ?? 0) > 0
      ? { icon: Power, label: "Switch" }
      : null,
    (level.objectives.plates ?? 0) > 0
      ? { icon: Square, label: "Plate" }
      : null,
    (level.objectives.rescue ?? 0) > 0
      ? { icon: Bot, label: `Rescue ${level.objectives.rescue}` }
      : null,
  ];

  const warriorObjectives = [
    (level.objectives.enemies ?? 0) > 0
      ? {
          icon: Crosshair,
          label: `${level.objectives.enemies} robot${
            level.objectives.enemies === 1 ? "" : "s"
          }`,
        }
      : null,
    level.objectives.coins > 0
      ? {
          icon: Coins,
          label: `${level.objectives.coins} coin${
            level.objectives.coins === 1 ? "" : "s"
          }`,
        }
      : null,
    level.objectives.chest ? { icon: Gem, label: "Chest" } : null,
  ];

  const platformerObjectives = [
    (level.objectives.enemies ?? 0) > 0
      ? {
          icon: Crosshair,
          label: `${level.objectives.enemies} monster${
            level.objectives.enemies === 1 ? "" : "s"
          }`,
        }
      : null,
    level.objectives.coins > 0
      ? { icon: Coins, label: `${level.objectives.coins} coins` }
      : null,
    level.objectives.exit ? { icon: Flag, label: "Castle gate" } : null,
  ];

  const wizardObjectives = [
    level.objectives.coins > 0
      ? {
          icon: Coins,
          label: `${level.objectives.coins} treasure${
            level.objectives.coins === 1 ? "" : "s"
          }`,
        }
      : null,
    level.objectives.key ? { icon: KeyRound, label: "Key" } : null,
    level.objectives.gate ? { icon: DoorOpen, label: "Gate" } : null,
    level.objectives.chest ? { icon: Gem, label: "Chest" } : null,
    (level.objectives.switches ?? 0) > 0
      ? { icon: Power, label: "Rune switch" }
      : null,
    (level.objectives.guardians ?? 0) > 0
      ? { icon: Shield, label: `${level.objectives.guardians} guardian` }
      : null,
    (level.objectives.npcs ?? 0) > 0
      ? { icon: MessageCircle, label: "Castle friend" }
      : null,
  ];

  const treasureObjectives = [
    level.objectives.coins > 0
      ? {
          icon: Coins,
          label: `${level.objectives.coins} coin${
            level.objectives.coins === 1 ? "" : "s"
          }`,
        }
      : null,
    level.objectives.key ? { icon: KeyRound, label: "Key" } : null,
    level.objectives.gate ? { icon: DoorOpen, label: "Gate" } : null,
    level.objectives.chest ? { icon: Gem, label: "Chest" } : null,
  ];

  const objectives = (
    kind === "robot"
      ? robotObjectives
      : kind === "wizard"
        ? wizardObjectives
        : kind === "warrior"
          ? warriorObjectives
          : kind === "platformer"
            ? platformerObjectives
            : treasureObjectives
  ).filter((objective): objective is { icon: typeof Coins; label: string } =>
    objective !== null
  );

  const content = (
    <>
      <div
        className={`flex size-11 shrink-0 flex-col items-center justify-center rounded-xl border text-xs font-bold ${
          level.completed
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : level.unlocked
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-border bg-muted text-muted-foreground"
        }`}
      >
        {level.completed ? (
          <CheckCircle2 className="size-5" />
        ) : level.unlocked ? (
          <span>{level.order}</span>
        ) : (
          <Lock className="size-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold">{level.title}</h3>
          {level.completed ? (
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              Completed
            </span>
          ) : level.unlocked ? (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              Open
            </span>
          ) : (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
              Locked
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {level.summary}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {objectives.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground"
            >
              <Icon className="size-2.5" />
              {label}
            </span>
          ))}
          <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground">
            <ListChecks className="size-2.5" />
            {level.commandLimit} commands
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
          <Sparkles className="size-3.5" />
          {level.xpEarned}/{level.xpReward} XP
        </span>
        {level.bestScore > 0 ? (
          <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
            <Trophy className="size-3 text-amber-500" />
            Best {level.bestScore}
          </span>
        ) : null}
        {level.unlocked ? (
          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
            {level.completed ? "Replay" : "Play"}
            <ArrowRight className="size-3" />
          </span>
        ) : null}
      </div>
    </>
  );

  if (!level.unlocked) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/20 p-3 opacity-70">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/games/${gameSlug}/play/${level.slug}`}
      className="flex items-center gap-3 rounded-2xl border border-border bg-muted/20 p-3 transition hover:border-primary/40 hover:bg-accent"
    >
      {content}
    </Link>
  );
}

function GameDetailSkeleton() {
  return (
    <main className="min-h-screen bg-background px-3 py-8 sm:px-5">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 h-5 w-24 animate-pulse rounded-full bg-muted" />
        <div className="h-56 animate-pulse rounded-3xl bg-muted/60" />
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="h-96 animate-pulse rounded-2xl bg-muted/60" />
          <div className="h-96 animate-pulse rounded-2xl bg-muted/60" />
        </div>
      </div>
    </main>
  );
}
