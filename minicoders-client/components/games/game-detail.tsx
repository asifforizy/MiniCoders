import Link from "next/link";
import {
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
  MessageCircle,
  Play,
  Power,
  Shield,
  Sparkles,
  Square,
  Terminal,
  Trophy,
  Zap,
} from "lucide-react";

import type { GameDetail, GameDetailLevel } from "@/utils/types";

import { WORLD_META } from "./worlds";
import { WorldArt } from "./world-art";

export function GameHero({
  game,
  nextLevel,
}: {
  game: GameDetail;
  nextLevel: GameDetailLevel | null;
}) {
  const meta = WORLD_META[game.kind];
  const percent = game.totalLevels
    ? Math.round((game.completedLevels / game.totalLevels) * 100)
    : 0;
  const earnedXp = game.levels.reduce((total, level) => total + level.xpEarned, 0);
  const isComplete =
    game.levels.length > 0 && game.levels.every((level) => level.completed);
  const ctaLabel =
    game.completedLevels > 0 ? "Continue Adventure" : "Start Adventure";

  return (
    <section className="relative overflow-hidden bg-banner-warm text-banner-foreground">
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[58%] md:block">
        <WorldArt kind={game.kind} className="h-full w-full" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(90deg, var(--banner-warm) 0%, color-mix(in srgb, var(--banner-warm) 58%, transparent) 45%, transparent 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 sm:pb-20 sm:pt-8">
        <Link
          href="/games"
          className="inline-flex items-center gap-2 text-sm font-semibold text-banner-foreground/65 transition-colors hover:text-banner-accent"
        >
          <ArrowLeft className="size-4" />
          World atlas
        </Link>

        <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-banner-foreground/25 bg-banner-foreground/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-banner-accent"
            >
              {meta.label}
            </span>
            <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
              {game.title}
            </h1>
            <p className="mt-3 text-base font-semibold text-banner-accent sm:text-lg">
              {game.tagline}
            </p>
            <p className="mt-4 max-w-xl text-sm leading-7 text-banner-foreground/75 sm:text-base">
              {game.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {!isComplete && nextLevel ? (
                <Link
                  href={`/games/${game.slug}/play/${nextLevel.slug}`}
                  className="group inline-flex items-center gap-2 rounded-xl border-2 border-on-accent bg-brand-yellow px-6 py-3.5 text-[15px] font-extrabold text-on-accent shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
                >
                  <Play className="size-4 fill-current" />
                  {ctaLabel}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-xl border-2 border-success/40 bg-success-muted px-5 py-3 text-sm font-bold text-success">
                  <Trophy className="size-4" />
                  Adventure complete!
                </span>
              )}
              {!isComplete && nextLevel && (
                <span className="text-xs font-semibold text-banner-foreground/60">
                  Next: Level {nextLevel.order} — {nextLevel.title}
                </span>
              )}
            </div>
          </div>

          {/* Quest log card */}
          <div className="rounded-[1.75rem] border-2 border-border bg-card p-5 text-foreground shadow-[5px_5px_0_0_var(--brand-purple)] sm:p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-foreground">
                <Terminal className="size-4 text-brand-purple-text" />
                Quest log
              </span>
              <span className="font-mono text-xs font-bold text-muted-foreground">
                {percent}%
              </span>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-success transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <QuestStat
                icon={CheckCircle2}
                label="Cleared"
                value={`${game.completedLevels}/${game.totalLevels}`}
              />
              <QuestStat
                icon={Sparkles}
                label="XP earned"
                value={String(earnedXp)}
              />
              <QuestStat
                icon={Trophy}
                label="Best score"
                value={String(
                  game.levels.reduce(
                    (best, level) => Math.max(best, level.bestScore),
                    0,
                  ),
                )}
              />
            </div>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              {game.kind === "robot"
                ? "Write commands and if / else checks to guide RX-7 through the factory."
                : game.kind === "wizard"
                  ? "Cast reusable functions to open gates and banish guardians."
                  : game.kind === "warrior"
                    ? "Program Nova with variables, loops and conditions to win the battle."
                    : game.kind === "platformer"
                      ? "Command your hero in real time — run, jump and fight with code."
                      : "Write one command per line to guide Mira through the forest."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function QuestStat({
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
      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        <Icon className="size-3" />
        {label}
      </div>
      <div className="mt-0.5 text-lg font-extrabold tabular-nums text-foreground">
        {value}
      </div>
    </div>
  );
}

/** Real commands and concepts from the game's level data. */
export function FieldGuide({ game }: { game: GameDetail }) {
  const meta = WORLD_META[game.kind];
  const commands = Array.from(
    new Set(game.levels.flatMap((level) => level.commands)),
  );

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-[1.75rem] border-2 border-border bg-card p-6 sm:p-7">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent-text">
          Field guide
        </p>
        <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-foreground">
          Programming concepts taught
        </h2>
        <ul className="mt-5 space-y-3">
          {meta.concepts.map((concept) => (
            <li key={concept} className="flex items-start gap-3">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-lavender/60 text-brand-purple-text">
                <CheckCircle2 className="size-3.5" />
              </span>
              <span className="text-sm font-semibold leading-6 text-foreground">
                {concept}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-[1.75rem] border-2 border-border bg-card p-6 sm:p-7">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
          Command kit
        </p>
        <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-foreground">
          Code you will write
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Every level introduces these real JavaScript helpers. Plug them
          together to solve the mission.
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {commands.map((command) => (
            <code
              key={command}
              className="rounded-lg border border-border bg-code-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-code-foreground"
            >
              {command}
            </code>
          ))}
        </div>
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-border bg-muted/30 p-3 text-xs leading-5 text-muted-foreground">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" />
          Plan the route before you run. Fewer steps means a higher score, and
          the run log shows exactly where your hero got blocked.
        </div>
      </div>
    </section>
  );
}

/** Completed levels and real progress as a small badge shelf. */
export function QuestLog({ game }: { game: GameDetail }) {
  const completed = game.levels.filter((level) => level.completed);

  return (
    <section className="rounded-[1.75rem] border-2 border-border bg-card p-6 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-warning">
            Trophies
          </p>
          <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-foreground">
            Your cleared levels
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {completed.length} of {game.totalLevels} levels
        </span>
      </div>

      {completed.length > 0 ? (
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {completed.map((level) => (
            <li
              key={level.id}
              className="inline-flex items-center gap-2 rounded-full border-2 border-success/30 bg-success-muted px-3 py-1.5 text-xs font-bold text-success"
            >
              <Trophy className="size-3.5" />
              {level.order}. {level.title}
              {level.bestScore > 0 && (
                <span className="font-mono text-[10px] font-semibold text-success/80">
                  {level.bestScore} pts
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          No levels cleared yet. Your first trophy is waiting at the end of the
          trail.
        </p>
      )}
    </section>
  );
}

/** Winding level trail: the level select reads like a map, not a table. */
export function LevelTrail({ game }: { game: GameDetail }) {
  const firstOpen =
    game.levels.find((level) => level.unlocked && !level.completed) ??
    game.levels.find((level) => level.unlocked) ??
    null;

  return (
    <section aria-labelledby="trail-heading" className="relative">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
            Level map
          </p>
          <h2
            id="trail-heading"
            className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            Follow the trail
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {game.completedLevels}/{game.totalLevels} cleared
          {firstOpen ? ` · next up: ${firstOpen.title}` : " · adventure complete"}
        </span>
      </div>

      <div className="relative mt-8">
        {/* Center spine (desktop) + left spine (mobile) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 200 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-1/2 top-0 hidden h-full w-[240px] -translate-x-1/2 lg:block"
        >
          <path
            d="M100 12 C 176 120, 24 220, 100 330 C 176 440, 24 540, 100 650 C 176 760, 24 860, 100 988"
            fill="none"
            stroke="var(--brand-purple-text)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="0.5 15"
            opacity="0.45"
          />
        </svg>
        <div
          aria-hidden="true"
          className="absolute left-[27px] top-3 h-[calc(100%-1.5rem)] w-0.5 rounded bg-brand-purple-text/25 lg:hidden"
        />

        <ol className="relative space-y-5 lg:space-y-2">
          {game.levels.map((level, index) => {
            const onLeft = index % 2 === 0;
            return (
              <li
                key={level.id}
                className="relative grid grid-cols-[auto_1fr] items-center gap-x-4 lg:min-h-[176px] lg:grid-cols-[1fr_auto_1fr] lg:gap-x-0"
              >
                {onLeft ? (
                  <LevelCard
                    level={level}
                    gameSlug={game.slug}
                    kind={game.kind}
                    className="order-2 lg:order-1 lg:pr-10"
                    align="left"
                  />
                ) : (
                  <span aria-hidden="true" className="hidden lg:order-1 lg:block" />
                )}

                <LevelNode level={level} gameSlug={game.slug} className="order-1 lg:order-2" />

                {onLeft ? (
                  <span aria-hidden="true" className="hidden lg:order-3 lg:block" />
                ) : (
                  <LevelCard
                    level={level}
                    gameSlug={game.slug}
                    kind={game.kind}
                    className="order-2 lg:order-3 lg:pl-10"
                    align="right"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function LevelNode({
  level,
  gameSlug,
  className,
}: {
  level: GameDetailLevel;
  gameSlug: string;
  className?: string;
}) {
  const badgeClasses = level.completed
    ? "border-success/40 bg-success text-background"
    : level.unlocked
      ? "border-border bg-primary text-primary-foreground shadow-[3px_3px_0_0_var(--brand-orange)]"
      : "border-border bg-muted text-muted-foreground";

  const inner = level.completed ? (
    <CheckCircle2 className="size-6" />
  ) : level.unlocked ? (
    <span className="font-heading text-base font-extrabold">{level.order}</span>
  ) : (
    <Lock className="size-5" />
  );

  const node = (
    <span
      className={`relative z-10 flex size-12 items-center justify-center rounded-full border-2 sm:size-14 ${badgeClasses}`}
    >
      {inner}
    </span>
  );

  return (
    <div className={`flex justify-center ${className ?? ""}`}>
      {level.unlocked ? (
        <Link
          href={`/games/${gameSlug}/play/${level.slug}`}
          aria-label={`Play level ${level.order}: ${level.title}`}
          className="rounded-full transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {node}
        </Link>
      ) : (
        node
      )}
    </div>
  );
}

function LevelCard({
  level,
  gameSlug,
  kind,
  className,
  align,
}: {
  level: GameDetailLevel;
  gameSlug: string;
  kind: GameDetail["kind"];
  className?: string;
  align: "left" | "right";
}) {
  const locked = !level.unlocked;
  const objectives = getObjectiveChips(level, kind);

  const body = (
    <>
      <div
        className={`flex flex-wrap items-center gap-2 ${align === "left" ? "lg:justify-end" : ""}`}
      >
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          Level {String(level.order).padStart(2, "0")}
        </span>
        {level.completed ? (
          <span className="rounded-full bg-success-muted px-2 py-0.5 text-[10px] font-bold text-success">
            Completed
          </span>
        ) : level.unlocked ? (
          <span className="rounded-full bg-brand-lavender/50 px-2 py-0.5 text-[10px] font-bold text-brand-purple-text">
            Open
          </span>
        ) : (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
            Locked
          </span>
        )}
      </div>
      <h3 className="mt-1 font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
        {level.title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground lg:inline-block">
        {level.summary}
      </p>

      <div className={`mt-3 flex flex-wrap items-center gap-1.5 ${align === "left" ? "lg:justify-end" : ""}`}>
        {objectives.map(({ icon: Icon, label }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground"
          >
            <Icon className="size-2.5" />
            {label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
          <ListChecks className="size-2.5" />
          {level.commandLimit} commands
        </span>
      </div>

      <div
        className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold ${
          align === "left" ? "lg:justify-end" : ""
        }`}
      >
        <span className="inline-flex items-center gap-1 text-brand-purple-text">
          <Sparkles className="size-3.5" />
          {level.xpEarned}/{level.xpReward} XP
        </span>
        {level.bestScore > 0 && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Trophy className="size-3 text-warning" />
            Best {level.bestScore}
          </span>
        )}
        {level.unlocked && (
          <span className="inline-flex items-center gap-1 text-foreground">
            {level.completed ? "Replay" : "Play"}
            <ArrowRight className="size-3" />
          </span>
        )}
      </div>
    </>
  );

  const shellClass = `block rounded-2xl border-2 p-4 transition-all duration-200 ${
    locked
      ? "cursor-not-allowed border-border bg-muted/20 opacity-65"
      : "border-border bg-card hover:-translate-y-0.5 hover:border-brand-purple/50 hover:shadow-[4px_4px_0_0_var(--brand-lavender)]"
  }`;

  if (locked) {
    return (
      <div className={`${className ?? ""} ${shellClass}`} aria-disabled="true">
        {body}
      </div>
    );
  }

  return (
    <Link
      href={`/games/${gameSlug}/play/${level.slug}`}
      className={`${className ?? ""} ${shellClass}`}
    >
      {body}
    </Link>
  );
}

function getObjectiveChips(
  level: GameDetailLevel,
  kind: GameDetail["kind"],
): Array<{ icon: typeof Coins; label: string }> {
  const o = level.objectives;
  const chips: Array<{ icon: typeof Coins; label: string } | null> = [];

  if (kind === "robot") {
    if ((o.cores ?? 0) > 0) chips.push({ icon: Zap, label: `${o.cores} core${o.cores === 1 ? "" : "s"}` });
    if ((o.switches ?? 0) > 0) chips.push({ icon: Power, label: "Switch" });
    if ((o.plates ?? 0) > 0) chips.push({ icon: Square, label: "Plate" });
    if ((o.rescue ?? 0) > 0) chips.push({ icon: Bot, label: `Rescue ${o.rescue}` });
  } else if (kind === "wizard") {
    if (o.coins > 0) chips.push({ icon: Coins, label: `${o.coins} treasure` });
    if (o.key) chips.push({ icon: KeyRound, label: "Key" });
    if (o.gate) chips.push({ icon: DoorOpen, label: "Gate" });
    if (o.chest) chips.push({ icon: Gem, label: "Chest" });
    if ((o.switches ?? 0) > 0) chips.push({ icon: Power, label: "Rune switch" });
    if ((o.guardians ?? 0) > 0) chips.push({ icon: Shield, label: `${o.guardians} guardian` });
    if ((o.npcs ?? 0) > 0) chips.push({ icon: MessageCircle, label: "Castle friend" });
  } else if (kind === "warrior") {
    if ((o.enemies ?? 0) > 0) chips.push({ icon: Crosshair, label: `${o.enemies} robot${o.enemies === 1 ? "" : "s"}` });
    if (o.coins > 0) chips.push({ icon: Coins, label: `${o.coins} coin${o.coins === 1 ? "" : "s"}` });
    if (o.chest) chips.push({ icon: Gem, label: "Chest" });
  } else if (kind === "platformer") {
    if ((o.enemies ?? 0) > 0) chips.push({ icon: Crosshair, label: `${o.enemies} monster${o.enemies === 1 ? "" : "s"}` });
    if (o.coins > 0) chips.push({ icon: Coins, label: `${o.coins} coins` });
    if (o.exit) chips.push({ icon: Flag, label: "Castle gate" });
  } else {
    if (o.coins > 0) chips.push({ icon: Coins, label: `${o.coins} coin${o.coins === 1 ? "" : "s"}` });
    if (o.key) chips.push({ icon: KeyRound, label: "Key" });
    if (o.gate) chips.push({ icon: DoorOpen, label: "Gate" });
    if (o.chest) chips.push({ icon: Gem, label: "Chest" });
  }

  return chips.filter((chip): chip is { icon: typeof Coins; label: string } => chip !== null);
}
