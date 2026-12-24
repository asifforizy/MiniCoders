import Link from "next/link";
import {
  ArrowRight,
  Check,
  Code2,
  Compass,
  Gamepad2,
  Play,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from "lucide-react";

import type { GameCard } from "@/utils/types";

import { WORLD_META } from "./worlds";
import { WorldArt } from "./world-art";

/** Adventure hero: immersive dark world stage with the flagship artwork. */
export function AdventureHero({ startedGame }: { startedGame?: GameCard }) {
  return (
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
      {/* Panoramic world strip */}
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] lg:block">
        <div className="absolute inset-0 opacity-70">
          <WorldArt kind="platformer" className="h-full w-full" />
        </div>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(90deg, var(--banner-warm) 0%, color-mix(in srgb, var(--banner-warm) 62%, transparent) 42%, transparent 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:min-h-[540px] lg:py-24">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
            <Gamepad2 className="size-3.5" />
            MiniCoders Games
          </p>

          <h1 className="mt-6 font-heading text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-6xl">
            Pick a world.
            <span className="block text-banner-accent">Write the code.</span>
            <span className="block">Save the day.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-banner-foreground/85 sm:text-lg">
            Five hand-built pixel worlds run on real JavaScript. Guide heroes,
            pilot robots and cast spells by writing commands — every run
            responds instantly, right in your browser.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="#world-map"
              className="group inline-flex items-center justify-center gap-2 rounded-xl border-2 border-on-accent bg-brand-yellow px-6 py-3.5 text-[15px] font-extrabold text-on-accent shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
            >
              <Compass className="size-4" />
              Explore Adventures
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            {startedGame && (
              <Link
                href="#continue"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-banner-foreground/25 px-6 py-3.5 text-[15px] font-bold text-banner-foreground transition-colors hover:border-banner-accent hover:text-banner-accent"
              >
                <Play className="size-4 fill-current" />
                Continue {startedGame.title}
              </Link>
            )}
          </div>

          <div className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-banner-foreground/75">
            {[
              "Real JavaScript",
              "Instant feedback",
              "Earn XP",
              "Unlock levels",
            ].map((feature) => (
              <span key={feature} className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-banner-accent" />
                {feature}
              </span>
            ))}
          </div>
        </div>

        {/* Floating code chip for the hero */}
        <div className="pointer-events-none absolute bottom-8 right-8 hidden rotate-2 rounded-xl border-2 border-code-foreground/20 bg-code-surface/90 px-4 py-3 font-mono text-xs text-code-foreground shadow-[4px_4px_0_0_var(--brand-purple)] xl:block">
          <span className="text-code-foreground/40">hero.js</span>
          <div className="mt-1.5">
            <span className="text-code-foreground/80">hero</span>
            <span className="text-code-foreground/40">.</span>
            <span className="text-brand-yellow">moveRight</span>
            <span className="text-brand-orange">(3)</span>
          </div>
          <div>
            <span className="text-code-foreground/80">hero</span>
            <span className="text-code-foreground/40">.</span>
            <span className="text-brand-yellow">jump</span>
            <span className="text-code-foreground/50">()</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One highlighted world with its artwork, story and learning focus. */
export function FeaturedAdventure({ game }: { game: GameCard }) {
  const meta = WORLD_META[game.kind];
  const percent = game.totalLevels
    ? Math.round((game.completedLevels / game.totalLevels) * 100)
    : 0;

  return (
    <section aria-labelledby="featured-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-accent-text">
            01 — Featured adventure
          </p>
          <h2
            id="featured-heading"
            className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            This month&apos;s big quest
          </h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
      </div>

      <div className="mt-7 grid items-stretch gap-0 overflow-hidden rounded-[2rem] border-2 border-border bg-card lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative min-h-[280px] overflow-hidden bg-code-surface sm:min-h-[360px] lg:min-h-[440px]">
          <div className="absolute inset-0">
            <WorldArt kind={game.kind} className="h-full w-full" />
          </div>
          <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-lg border border-code-foreground/20 bg-code-surface/85 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-code-foreground">
            <Sparkles className="size-3.5 text-brand-yellow" />
            {game.totalLevels} levels
          </div>
          {game.isStarted && (
            <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-code-foreground/15 bg-code-surface/90 px-4 py-3">
              <div className="flex items-center justify-between text-xs font-semibold text-code-foreground">
                <span>
                  {game.completedLevels}/{game.totalLevels} cleared
                </span>
                <span>{percent}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-code-foreground/15">
                <div
                  className="h-full rounded-full bg-brand-yellow transition-all"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
          <div>
            <h3 className="font-heading text-3xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-4xl">
              {game.title}
            </h3>
            <p className="mt-2 text-sm font-semibold text-brand-purple-text">
              {game.tagline}
            </p>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              {game.description}
            </p>

            <div className="mt-6 border-t border-dashed border-border pt-5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                What you will learn
              </p>
              <ul className="mt-3 space-y-2.5">
                {meta.concepts.map((concept) => (
                  <li
                    key={concept}
                    className="flex items-start gap-2.5 text-sm font-semibold text-foreground"
                  >
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-lavender/60 text-brand-purple-text">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {concept}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/games/${game.slug}`}
              className="group inline-flex items-center gap-2 rounded-xl border-2 border-border bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
            >
              <Gamepad2 className="size-4" />
              Explore Game
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <span className="text-xs text-muted-foreground">
              {game.isStarted
                ? "Your progress is saved."
                : "No install needed. Start in seconds."}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Real in-progress games only; hidden when nothing has been started. */
export function ContinuePlaying({ games }: { games: GameCard[] }) {
  const started = games.filter(
    (game) => game.isStarted || game.completedLevels > 0,
  );
  if (started.length === 0) return null;

  return (
    <section id="continue" aria-labelledby="continue-heading" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-success">
            03 — Your journey
          </p>
          <h2
            id="continue-heading"
            className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            Continue your adventure
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-muted-foreground">
          Pick up exactly where you left off. Your XP and cleared levels are
          already saved.
        </p>
      </div>

      <div className="mt-7 divide-y-2 divide-dashed divide-border overflow-hidden rounded-[2rem] border-2 border-border bg-card">
        {started.map((game) => {
          const percent = game.totalLevels
            ? Math.round((game.completedLevels / game.totalLevels) * 100)
            : 0;
          const meta = WORLD_META[game.kind];

          return (
            <article
              key={game.id}
              className="group grid items-center gap-5 p-5 sm:grid-cols-[180px_1fr_auto] sm:p-6"
            >
              <Link
                href={`/games/${game.slug}`}
                className="block h-28 overflow-hidden rounded-2xl border-2 border-border bg-code-surface transition-transform duration-300 group-hover:scale-[1.02]"
                tabIndex={-1}
                aria-hidden="true"
              >
                <WorldArt kind={game.kind} />
              </Link>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-heading text-xl font-extrabold tracking-tight text-foreground">
                    {game.title}
                  </h3>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {game.tagline}
                </p>

                <div className="mt-3 max-w-md">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                    <span>
                      {game.completedLevels}/{game.totalLevels} levels cleared
                    </span>
                    <span>{percent}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-success transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="size-3.5 text-brand-purple-text" />
                    {game.earnedXp} XP
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Trophy className="size-3.5 text-warning" />
                    Best score {game.bestScore}
                  </span>
                </div>
              </div>

              <Link
                href={`/games/${game.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-border bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Play className="size-4 fill-current" />
                Continue Adventure
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/** New worlds as poster-style covers with distinct framing per world. */
export function NewAdventures({ games }: { games: GameCard[] }) {
  if (games.length === 0) return null;

  return (
    <section aria-labelledby="new-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-brand-purple-text">
            04 — Uncharted worlds
          </p>
          <h2
            id="new-heading"
            className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            New adventures
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-muted-foreground">
          Fresh worlds waiting for a first run. Each one teaches a different
          coding idea through play.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((game, index) => {
          const meta = WORLD_META[game.kind];
          const stagger =
            index % 3 === 1
              ? "lg:translate-y-7"
              : index % 3 === 2
                ? "lg:-translate-y-2"
                : "";

          return (
            <Link
              key={game.id}
              href={`/games/${game.slug}`}
              className={`group relative block overflow-hidden rounded-[1.75rem] border-2 border-border bg-code-surface text-code-foreground shadow-[6px_6px_0_0_var(--brand-lavender)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[9px_9px_0_0_var(--brand-purple)] ${stagger}`}
            >
              <div className="relative h-[340px] sm:h-[380px]">
                <WorldArt kind={game.kind} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]" />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, transparent 30%, color-mix(in srgb, var(--code-surface) 88%, transparent) 100%)",
                  }}
                />
                <span
                  className="absolute left-4 top-4 rounded-full border border-code-foreground/20 bg-code-surface/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-code-foreground"
                >
                  {meta.label}
                </span>
                <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-code-surface/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-yellow">
                  <Star className="size-3 fill-current" />
                  {game.totalLevels} levels
                </span>
              </div>

              <div className="relative -mt-16 p-5">
                <h3 className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-code-foreground">
                  {game.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-code-foreground/70">
                  {game.tagline}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-code-foreground/15 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-code-foreground/75">
                    <Zap className="size-3.5 text-brand-yellow" />
                    {meta.focus}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-brand-yellow">
                    Explore
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/** Short editorial strip explaining how an adventure works. */
export function HowItWorksStrip() {
  const steps = [
    {
      icon: Code2,
      title: "Write real commands",
      text: "Type JavaScript like moveForward() or collectCoin() in the code editor.",
    },
    {
      icon: Play,
      title: "Run it live",
      text: "Your hero follows the instructions instantly on the pixel map.",
    },
    {
      icon: Trophy,
      title: "Clear and unlock",
      text: "Finish the objectives to earn XP and open the next level.",
    },
  ];

  return (
    <section className="border-t-2 border-border pt-10">
      <div className="grid gap-6 sm:grid-cols-3 sm:gap-8">
        {steps.map(({ icon: Icon, title, text }, index) => (
          <div key={title} className="flex gap-4">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-border bg-card font-heading text-lg font-extrabold text-brand-purple-text">
              {index + 1}
            </span>
            <div>
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                <Icon className="size-4 text-brand-purple-text" />
                {title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
