"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Compass, Sparkles } from "lucide-react";

import type { GameKind } from "@/utils/types";

import { WORLD_META } from "./worlds";
import { WorldArt } from "./world-art";

export type MapGame = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  kind: GameKind;
  totalLevels: number;
  completedLevels: number;
  earnedXp: number;
  bestScore: number;
  isStarted: boolean;
};

// Island coordinates on the desktop map (percentages of the map canvas).
const PIN_POSITIONS = [
  { left: 9, top: 56 },
  { left: 27, top: 27 },
  { left: 45, top: 60 },
  { left: 65, top: 29 },
  { left: 83, top: 54 },
] as const;

export function AdventureMap({ games }: { games: MapGame[] }) {
  const [selected, setSelected] = useState(0);

  if (games.length === 0) return null;

  const activeIndex = Math.min(selected, games.length - 1);
  const active = games[activeIndex];
  const activeMeta = WORLD_META[active.kind];
  const percent = active.totalLevels
    ? Math.round((active.completedLevels / active.totalLevels) * 100)
    : 0;

  return (
    <section id="world-map" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-warning">
            02 — Adventure map
          </p>
          <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Choose your destination
          </h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-muted-foreground">
          Every world runs on real JavaScript. Hover or select an island to
          scout it out, then step in to see its levels and start playing.
        </p>
      </div>

      {/* Desktop map */}
      <div className="relative mt-8 hidden h-[560px] overflow-hidden rounded-[2rem] border-2 border-border bg-code-surface text-code-foreground md:block">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--code-foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--code-foreground) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 50% 50%, transparent 35%, var(--code-surface) 100%)",
          }}
        />

        {/* Dotted route connecting the worlds */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 560"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d="M110 330 C 170 140 230 100 270 130 C 320 166 390 300 450 330 C 520 364 590 140 650 132 C 716 124 790 280 830 310 C 870 338 930 300 960 260"
            fill="none"
            stroke="var(--brand-lavender)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="2 16"
            opacity="0.55"
          />
          <path
            d="M110 330 C 170 140 230 100 270 130 C 320 166 390 300 450 330 C 520 364 590 140 650 132 C 716 124 790 280 830 310 C 870 338 930 300 960 260"
            fill="none"
            stroke="var(--brand-yellow)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.3"
          />
        </svg>

        <span className="absolute left-6 top-5 inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-code-foreground/60">
          <Compass className="size-4 text-brand-yellow" />
          World atlas
        </span>

        {games.map((game, index) => {
          const position =
            PIN_POSITIONS[index % PIN_POSITIONS.length] ?? PIN_POSITIONS[0];
          const isActive = index === activeIndex;
          const meta = WORLD_META[game.kind];

          return (
            <button
              key={game.id}
              type="button"
              onClick={() => setSelected(index)}
              onMouseEnter={() => setSelected(index)}
              onFocus={() => setSelected(index)}
              aria-pressed={isActive}
              aria-label={`Select ${game.title}`}
              className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 text-center"
              style={{ left: `${position.left}%`, top: `${position.top}%` }}
            >
              <span
                className={`relative block size-24 overflow-hidden rounded-full border-4 bg-code-foreground/5 transition-all duration-300 group-hover:scale-105 lg:size-28 ${
                  isActive
                    ? "border-brand-yellow shadow-[0_0_0_6px_color-mix(in_srgb,var(--brand-yellow)_25%,transparent)]"
                    : "border-code-foreground/20"
                }`}
              >
                <WorldArt kind={game.kind} className="h-full w-full" />
                {game.completedLevels > 0 && (
                  <span className="absolute bottom-1 right-1 flex size-6 items-center justify-center rounded-full border-2 border-code-surface bg-success text-background">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                )}
              </span>
              <span
                className={`max-w-[10.5rem] rounded-lg px-2.5 py-1 text-sm font-extrabold leading-tight transition-colors ${
                  isActive
                    ? "bg-code-foreground text-code-surface"
                    : "bg-code-foreground/10 text-code-foreground"
                }`}
              >
                {game.title}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-code-foreground/70">
                {meta.label} · {game.totalLevels} levels
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile destination picker */}
      <div className="mt-8 md:hidden">
        <div className="flex snap-x gap-3 overflow-x-auto pb-2">
          {games.map((game, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={isActive}
                className={`flex w-44 shrink-0 snap-start flex-col gap-2 rounded-2xl border-2 p-2.5 text-left transition-colors ${
                  isActive
                    ? "border-brand-purple bg-brand-lavender/30"
                    : "border-border bg-card"
                }`}
              >
                <span className="block h-24 overflow-hidden rounded-xl">
                  <WorldArt kind={game.kind} />
                </span>
                <span className="text-sm font-extrabold leading-tight text-foreground">
                  {game.title}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {WORLD_META[game.kind].label} · {game.totalLevels} levels
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected destination preview */}
      <div
        aria-live="polite"
        className="relative mt-4 overflow-hidden rounded-[1.75rem] border-2 border-border bg-card"
      >
        <div className="grid md:grid-cols-[280px_1fr] lg:grid-cols-[340px_1fr]">
          <div className="relative min-h-44 overflow-hidden bg-code-surface md:min-h-[240px]">
            <div className="absolute inset-0">
              <WorldArt kind={active.kind} className="h-full w-full" />
            </div>
            <span
              className="absolute left-4 top-4 rounded-full border border-code-foreground/20 bg-code-surface/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-code-foreground"
            >
              {activeMeta.label}
            </span>
          </div>
          <div className="flex flex-col justify-between gap-5 p-5 sm:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {active.title}
                </h3>
                {active.completedLevels === active.totalLevels &&
                active.totalLevels > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-muted px-2.5 py-0.5 text-[11px] font-bold text-success">
                    <Sparkles className="size-3" />
                    Completed
                  </span>
                ) : active.isStarted ? (
                  <span className="rounded-full bg-brand-lavender/50 px-2.5 py-0.5 text-[11px] font-bold text-brand-purple-text">
                    In progress
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                    New adventure
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                {active.tagline}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground">
                <span>{active.totalLevels} levels</span>
                <span>{activeMeta.focus}</span>
                {active.isStarted && (
                  <>
                    <span>{active.earnedXp} XP earned</span>
                    <span>Best score {active.bestScore}</span>
                  </>
                )}
              </div>

              {active.isStarted && (
                <div className="mt-4 max-w-sm">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>
                      {active.completedLevels}/{active.totalLevels} levels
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
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/games/${active.slug}`}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-border bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[4px_4px_0_0_var(--brand-orange)] transition-transform duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
              >
                Enter {active.title}
                <ArrowRight className="size-4" />
              </Link>
              <span className="text-xs text-muted-foreground">
                Explore the world, its chapters and your progress.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
