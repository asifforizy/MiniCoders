import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Code2,
  Coins,
  Crosshair,
  Gamepad2,
  Map,
  Play,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Wand2,
  Zap,
} from "lucide-react";

import { getGames } from "@/services/gamesApi";
import type { GamesData } from "@/utils/types";

export const metadata: Metadata = {
  title: "Games | MiniCoders",
  description:
    "Play interactive coding games, guide a hero with real commands, and learn programming basics.",
};

export default function GamesPage() {
  return (
    <Suspense fallback={<GamesSkeleton />}>
      <GamesContent />
    </Suspense>
  );
}

async function GamesContent() {
  let data: GamesData | null = null;
  let errorMessage: string | null = null;

  try {
    data = await getGames();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load games";
  }

  if (errorMessage || !data) {
    return (
      <main className="min-h-screen bg-background px-3 py-10 text-foreground sm:px-5">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
            <AlertCircle className="mx-auto mb-3 size-9 text-destructive" />
            <h1 className="text-lg font-semibold">Unable to load games</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMessage ?? "Something went wrong. Please try again."}
            </p>
            <Link
              href="/games"
              className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
            >
              Try again
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-3 py-10 text-foreground sm:px-5">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[48px_48px] opacity-30 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-40 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <header className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            Interactive coding adventures
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Learn to code.
            <span className="bg-gradient-to-r from-emerald-500 to-primary bg-clip-text text-transparent">
              {" "}
              Save the day.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Write real JavaScript commands to move a hero or a rescue robot
            across hand-built pixel maps. Collect treasure, dodge lasers, solve
            puzzles, and learn programming one step at a time.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-muted-foreground">
            <Feature icon={Code2} text="Real code" />
            <Feature icon={Zap} text="Instant feedback" />
            <Feature icon={Trophy} text="Earn XP" />
            <Feature icon={Star} text="Unlock levels" />
          </div>
        </header>

        <section className="mt-10 space-y-4">
          {data.games.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card py-20 text-center">
              <Gamepad2 className="mx-auto mb-3 size-10 text-muted-foreground" />
              <h2 className="text-lg font-semibold">No games yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                New adventures are on the way. Check back soon!
              </p>
            </div>
          ) : (
            data.games.map((game) => {
              const percent = game.totalLevels
                ? Math.round((game.completedLevels / game.totalLevels) * 100)
                : 0;

              return (
                <article
                  key={game.id}
                  className="group overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition hover:border-primary/40 hover:shadow-xl"
                >
                  <div className="grid gap-0 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
                    <div className="p-6 sm:p-8">
                      <div className="flex items-start gap-4">
                        <div
                          className={`flex size-14 shrink-0 items-center justify-center rounded-2xl border ${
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
                            <Bot className="size-7" />
                          ) : game.kind === "wizard" ? (
                            <Wand2 className="size-7" />
                          ) : game.kind === "warrior" ? (
                            <Crosshair className="size-7" />
                          ) : game.kind === "platformer" ? (
                            <Swords className="size-7" />
                          ) : (
                            <Map className="size-7" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-2xl font-bold tracking-tight">
                              {game.title}
                            </h2>
                            <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                              {game.totalLevels} levels
                            </span>
                            {game.kind === "robot" ? (
                              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-700 dark:text-cyan-300">
                                Logic
                              </span>
                            ) : game.kind === "wizard" ? (
                              <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                                Functions
                              </span>
                            ) : game.kind === "warrior" ? (
                              <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                                Shooter
                              </span>
                            ) : game.kind === "platformer" ? (
                              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                                Platformer RPG
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {game.tagline}
                          </p>
                        </div>
                      </div>

                      <p className="mt-5 max-w-2xl text-sm leading-6 text-muted-foreground">
                        {game.description}
                      </p>

                      <div className="mt-6 grid grid-cols-3 gap-2">
                        <Stat
                          icon={Sparkles}
                          label="XP earned"
                          value={String(game.earnedXp)}
                        />
                        <Stat
                          icon={Trophy}
                          label="Best score"
                          value={String(game.bestScore)}
                        />
                        <Stat
                          icon={Star}
                          label="Completed"
                          value={`${game.completedLevels}/${game.totalLevels}`}
                        />
                      </div>

                      <div className="mt-5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-foreground">
                            {game.isStarted
                              ? "Adventure in progress"
                              : "Ready to begin"}
                          </span>
                          <span className="text-muted-foreground">
                            {percent}%
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-primary transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Link
                          href={`/games/${game.slug}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90"
                        >
                          {game.isStarted ? (
                            <Play className="size-4" />
                          ) : (
                            <Gamepad2 className="size-4" />
                          )}
                          {game.isStarted ? "Continue adventure" : "Start adventure"}
                          <ArrowRight className="size-4" />
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          {game.isStarted
                            ? "Your progress is saved automatically."
                            : "No installation needed. Just write and run."}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`relative min-h-[260px] overflow-hidden border-t border-border p-6 lg:border-l lg:border-t-0 ${
                        game.kind === "robot"
                          ? "bg-[#0a1017]"
                          : game.kind === "wizard"
                            ? "bg-[#140f24]"
                            : game.kind === "warrior"
                              ? "bg-[#0b1220]"
                              : game.kind === "platformer"
                                ? "bg-[#101a24]"
                                : "bg-[#08111f]"
                      }`}
                    >
                      <div
                        className={`absolute inset-0 ${
                          game.kind === "robot"
                            ? "bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.18),transparent_55%)]"
                            : game.kind === "wizard"
                              ? "bg-[radial-gradient(circle_at_top_right,rgba(167,139,250,0.22),transparent_55%)]"
                              : game.kind === "warrior"
                                ? "bg-[radial-gradient(circle_at_top_right,rgba(244,63,94,0.2),transparent_55%)]"
                                : game.kind === "platformer"
                                  ? "bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.2),transparent_55%)]"
                                  : "bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.22),transparent_55%)]"
                        }`}
                      />
                      <div className="relative flex h-full flex-col justify-between">
                        <div>
                          <div
                            className={`text-xs font-semibold uppercase tracking-wider ${
                              game.kind === "robot"
                                ? "text-cyan-300/80"
                                : game.kind === "wizard"
                                  ? "text-violet-300/80"
                                  : game.kind === "warrior"
                                    ? "text-rose-300/80"
                                    : game.kind === "platformer"
                                      ? "text-amber-300/80"
                                      : "text-emerald-300/80"
                            }`}
                          >
                            Level map
                          </div>
                          <div className="mt-3 grid grid-cols-7 gap-1.5">
                            {(game.kind === "robot"
                              ? ROBOT_PREVIEW_TILES
                              : game.kind === "wizard"
                                ? WIZARD_PREVIEW_TILES
                                : game.kind === "warrior"
                                  ? WARRIOR_PREVIEW_TILES
                                  : game.kind === "platformer"
                                    ? PLATFORMER_PREVIEW_TILES
                                    : PREVIEW_TILES
                            ).map((tile, index) => (
                              <span
                                key={index}
                                className={`aspect-square rounded-[5px] ${tile}`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="mt-5 space-y-1.5">
                          {game.levels.slice(0, 4).map((level) => (
                            <div
                              key={level.id}
                              className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-200"
                            >
                              <span className="truncate">
                                {level.order}. {level.title}
                              </span>
                              <span
                                className={`ml-2 shrink-0 ${
                                  game.kind === "robot"
                                    ? "text-cyan-300"
                                    : game.kind === "wizard"
                                      ? "text-violet-300"
                                      : game.kind === "warrior"
                                        ? "text-rose-300"
                                        : game.kind === "platformer"
                                          ? "text-amber-300"
                                          : "text-emerald-300"
                                }`}
                              >
                                {level.xpReward} XP
                              </span>
                            </div>
                          ))}
                          {game.levels.length > 4 ? (
                            <div className="text-center text-[11px] text-slate-400">
                              +{game.levels.length - 4} more levels
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        <section className="mt-10 grid gap-3 sm:grid-cols-3">
          <HowItWorks
            icon={Code2}
            title="1. Write commands"
            text="Use simple commands like moveForward() and collectCoin() in the code editor."
          />
          <HowItWorks
            icon={Play}
            title="2. Run your code"
            text="Your character follows the instructions instantly. Watch every step on the pixel map."
          />
          <HowItWorks
            icon={Coins}
            title="3. Earn XP"
            text="Complete objectives, solve each puzzle, and unlock the next adventure."
          />
        </section>
      </div>
    </main>
  );
}

function Feature({
  icon: Icon,
  text,
}: {
  icon: typeof Code2;
  text: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5">
      <Icon className="size-3.5 text-primary" />
      {text}
    </span>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Sparkles;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 px-3 py-2">
      <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        <Icon className="size-3" />
        {label}
      </div>
      <div className="mt-0.5 text-lg font-bold tabular-nums">{value}</div>
    </div>
  );
}

function HowItWorks({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Code2;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-4" />
      </div>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p>
    </div>
  );
}

const PLATFORMER_PREVIEW_TILES = [
  "bg-[#16302f]",
  "bg-[#16302f]",
  "bg-[#2c6744]",
  "bg-[#1d4a33]",
  "bg-[#2c6744]",
  "bg-[#16302f]",
  "bg-[#16302f]",
  "bg-[#16302f]",
  "bg-[#f5cf55]",
  "bg-[#7550b5]",
  "bg-[#7c2230]",
  "bg-[#2c6744]",
  "bg-[#1d4a33]",
  "bg-[#16302f]",
  "bg-[#3d7a3c]",
  "bg-[#4a3524]",
  "bg-[#3d7a3c]",
  "bg-[#4a3524]",
  "bg-[#3d7a3c]",
  "bg-[#4a3524]",
  "bg-[#3d7a3c]",
];

const WARRIOR_PREVIEW_TILES = [
  "bg-[#172033]",
  "bg-[#141c2d]",
  "bg-[#25324a]",
  "bg-[#172033]",
  "bg-amber-400",
  "bg-[#141c2d]",
  "bg-[#172033]",
  "bg-[#141c2d]",
  "bg-rose-600",
  "bg-[#172033]",
  "bg-[#25324a]",
  "bg-[#141c2d]",
  "bg-[#172033]",
  "bg-rose-500",
  "bg-[#141c2d]",
  "bg-[#172033]",
  "bg-[#25324a]",
  "bg-[#141c2d]",
  "bg-[#172033]",
  "bg-amber-500",
  "bg-[#141c2d]",
  "bg-[#172033]",
  "bg-[#25324a]",
  "bg-[#141c2d]",
  "bg-[#172033]",
  "bg-emerald-500",
  "bg-[#141c2d]",
  "bg-[#172033]",
];

const WIZARD_PREVIEW_TILES = [
  "bg-[#2a2140]",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-violet-600",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-[#251c39]",
  "bg-amber-400",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-purple-800",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-violet-500",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-amber-500",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-[#251c39]",
  "bg-[#2a2140]",
  "bg-violet-400",
  "bg-[#251c39]",
  "bg-[#2a2140]",
];

const ROBOT_PREVIEW_TILES = [
  "bg-slate-900",
  "bg-slate-800",
  "bg-slate-900",
  "bg-cyan-500",
  "bg-slate-800",
  "bg-slate-900",
  "bg-slate-800",
  "bg-slate-800",
  "bg-red-500",
  "bg-slate-900",
  "bg-slate-800",
  "bg-slate-900",
  "bg-slate-900",
  "bg-slate-800",
  "bg-amber-500",
  "bg-slate-900",
  "bg-slate-800",
  "bg-slate-900",
  "bg-slate-800",
  "bg-slate-900",
  "bg-slate-800",
  "bg-emerald-500",
  "bg-slate-800",
  "bg-slate-900",
  "bg-slate-800",
  "bg-slate-900",
  "bg-slate-800",
  "bg-slate-900",
];

const PREVIEW_TILES = [
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-amber-400",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-emerald-800",
  "bg-emerald-900",
  "bg-cyan-700",
  "bg-emerald-800",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-emerald-900",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-amber-600",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-emerald-900",
  "bg-emerald-800",
  "bg-emerald-900",
];

function GamesSkeleton() {
  return (
    <main className="min-h-screen bg-background px-3 py-10 sm:px-5">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-10 h-28 max-w-2xl animate-pulse rounded-2xl bg-muted/60" />
        <div className="h-72 animate-pulse rounded-3xl bg-muted/60" />
      </div>
    </main>
  );
}

