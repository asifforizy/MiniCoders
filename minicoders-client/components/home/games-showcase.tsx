import Link from "next/link";
import { ArrowRight, Code2, Gamepad2, RotateCcw, Sparkles } from "lucide-react";

import { Reveal } from "./reveal";
import { SectionTag } from "./section-tag";

const PALETTE: Record<string, string> = {
  o: "var(--ink)",
  p: "var(--brand-purple)",
  l: "var(--brand-lavender)",
  y: "var(--brand-yellow)",
  b: "var(--brand-orange)",
  w: "var(--card)",
};

const HERO_ROWS = [
  "................",
  ".......yy.......",
  ".......oo.......",
  "...oooooooooo...",
  "..oppppppppppo..",
  "..opwwwwwwwwpo..",
  "..opwoowwoowpo..",
  "..opwwwwwwwwpo..",
  "..opwbwwwwbwpo..",
  "..opwwwwwwwwpo..",
  "...oooooooooo...",
  "......oooo......",
  "..ooppppppppoo..",
  "..oppwppppwppo..",
  "...oooooooooo...",
  "...bbbb..bbbb...",
] as const;

const GAMES = [
  {
    slug: "the-lost-treasure",
    title: "The Lost Treasure",
    tagline:
      "Write code, guide an adventurer, and uncover the hidden treasure.",
  },
  {
    slug: "code-warriors",
    title: "Code Warriors: Robot Invasion",
    tagline: "Pilot Nova through robot battlefields using real JavaScript.",
  },
  {
    slug: "legends-of-code",
    title: "Legends of Code: The Lost Kingdom",
    tagline:
      "A real-time fantasy platformer where your code fights beside you.",
  },
  {
    slug: "function-quest",
    title: "Function Quest",
    tagline: "Cast reusable spells to solve puzzles in an enchanted castle.",
  },
  {
    slug: "robot-rescue",
    title: "Robot Rescue",
    tagline: "Program a factory robot to dodge lasers and save its friends.",
  },
] as const;

function PixelHero() {
  return (
    <g shapeRendering="crispEdges">
      {HERO_ROWS.flatMap((row, rowIndex) =>
        row.split("").map((char, columnIndex) => {
          const fill = PALETTE[char];
          if (!fill) return null;

          return (
            <rect
              key={`${columnIndex}-${rowIndex}`}
              x={columnIndex}
              y={rowIndex}
              width="1"
              height="1"
              fill={fill}
            />
          );
        }),
      )}
    </g>
  );
}

export function GamesShowcase() {
  return (
    <section
      id="games"
      className="relative overflow-hidden border-t-2 border-border bg-background py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-10">
          {/* Editorial intro */}
          <div>
            <SectionTag index="03">Learning through play</SectionTag>
            <h2 className="mt-5 font-heading text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl">
              Your code is the
              <span className="text-brand-purple-text"> controller.</span>
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
              MiniCoders adventures are built with Phaser and run right in the
              browser. Kids write real JavaScript commands — loops, conditions
              and functions — and watch a hero, robot or wizard act them out on
              a hand-built pixel map.
            </p>

            <ul className="mt-7 space-y-3 text-sm font-semibold text-foreground">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-brand-lavender text-brand-purple-text">
                  <Code2 className="size-3.5" />
                </span>
                Write real JavaScript, not drag-and-drop blocks.
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-brand-yellow text-on-accent">
                  <Sparkles className="size-3.5" />
                </span>
                Every command gives instant visual feedback.
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-brand-orange text-on-accent">
                  <Gamepad2 className="size-3.5" />
                </span>
                Earn XP and unlock the next challenge as you go.
              </li>
            </ul>

            <Link
              href="/games"
              className="group mt-8 inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-brand-purple px-6 py-3 text-sm font-bold text-brand-foreground shadow-[4px_4px_0_0_var(--brand-orange)] transition-all duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
            >
              Explore the games
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Game stage */}
          <Reveal className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rotate-[1.5deg] rounded-[1.8rem] border-2 border-brand-purple/15 bg-brand-lavender/70"
            />
            <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-[8px_8px_0_0_var(--brand-purple)]">
              <div className="flex items-center justify-between border-b-2 border-ink bg-brand-yellow px-4 py-2.5 text-on-accent">
                <span className="flex items-center gap-2 text-sm font-extrabold">
                  <span className="grid size-6 place-items-center rounded-md border-2 border-ink bg-card">
                    <Sparkles className="size-3.5 text-brand-purple-text" />
                  </span>
                  Star Trail
                </span>
                <span className="rounded-md border border-ink/25 bg-card/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em]">
                  Level 3
                </span>
              </div>

              <svg
                viewBox="0 0 640 330"
                className="block h-auto w-full"
                role="img"
                aria-label="Pixel game scene: a purple hero character jumping toward a star on a floating platform"
              >
                <defs>
                  <pattern
                    id="games-grid"
                    width="28"
                    height="28"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 28 0 L 0 0 0 28"
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>

                <rect width="640" height="330" fill="var(--background)" />
                <rect width="640" height="330" fill="url(#games-grid)" />

                {/* Slow rolling hills */}
                <path
                  d="M0 240 C 90 170 190 200 270 236 C 350 272 430 190 520 214 C 580 230 620 244 640 240 L640 330 L0 330 Z"
                  fill="var(--brand-lavender)"
                  opacity="0.65"
                />

                {/* Ground */}
                <rect x="0" y="288" width="640" height="42" fill="var(--brand-purple)" />
                <rect x="0" y="288" width="640" height="8" fill="var(--brand-lavender)" />
                <rect x="0" y="296" width="640" height="34" fill="var(--brand-purple)" opacity="0.85" />

                {/* Floating platform */}
                <rect x="392" y="214" width="190" height="24" fill="var(--brand-purple)" />
                <rect x="392" y="214" width="190" height="7" fill="var(--brand-lavender)" />
                <rect x="392" y="238" width="190" height="6" fill="var(--ink)" opacity="0.25" />

                {/* Goal flag */}
                <g transform="translate(566 130)">
                  <rect x="0" y="0" width="5" height="84" fill="var(--ink)" />
                  <rect x="5" y="6" width="34" height="20" fill="var(--brand-orange)" />
                  <rect x="5" y="6" width="12" height="20" fill="var(--brand-yellow)" />
                </g>

                {/* Collectible stars */}
                <g className="game-coin-a">
                  <path
                    d="M470 156 l5 10 11 1 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -1 z"
                    fill="var(--brand-yellow)"
                    stroke="var(--ink)"
                    strokeWidth="2"
                  />
                </g>
                <g className="game-coin-b">
                  <path
                    d="M516 148 l4 8 9 1 -7 6 2 9 -8 -4 -8 4 2 -9 -7 -6 9 -1 z"
                    fill="var(--brand-orange)"
                    stroke="var(--ink)"
                    strokeWidth="2"
                  />
                </g>

                {/* Pixel hero mid-jump */}
                <g transform="translate(286 168) scale(4.2)">
                  <g className="game-hero-float">
                    <PixelHero />
                  </g>
                </g>

                <rect x="0" y="318" width="640" height="12" fill="var(--ink)" opacity="0.25" />
              </svg>

              {/* Code strip */}
              <div className="flex items-center justify-between gap-3 border-t-2 border-ink bg-code-surface px-4 py-3 font-mono text-[12px] text-code-foreground/85 sm:text-[13px]">
                <div className="min-w-0 overflow-x-auto whitespace-nowrap">
                  <span className="text-code-foreground/85">hero</span>
                  <span className="text-code-foreground/45">.</span>
                  <span className="text-brand-purple-text">moveRight</span>
                  <span className="text-warning">(3)</span>
                  <span className="ml-3 text-info">hero</span>
                  <span className="text-code-foreground/45">.</span>
                  <span className="text-brand-purple-text">jump</span>
                  <span className="text-code-foreground/55">()</span>
                </div>
                <span className="hidden shrink-0 items-center gap-1.5 rounded-lg border-2 border-ink bg-brand-yellow px-2.5 py-1 text-[11px] font-extrabold text-on-accent sm:inline-flex">
                  <RotateCcw className="size-3" />
                  Run
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Real games list */}
        <div className="mt-16 border-t-2 border-dashed border-border pt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h3 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Five worlds, one coding habit
            </h3>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Pick an adventure
            </span>
          </div>

          <ul className="mt-6 divide-y-2 divide-border">
            {GAMES.map((game, index) => (
              <li key={game.slug}>
                <Link
                  href={`/games/${game.slug}`}
                  className="group flex items-center gap-4 py-4 transition-colors hover:bg-brand-lavender/25 sm:gap-6 sm:px-3"
                >
                  <span className="w-7 shrink-0 font-mono text-xs font-bold text-accent-text">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading text-lg font-extrabold tracking-tight text-foreground transition-transform duration-200 group-hover:translate-x-1 sm:text-xl">
                      {game.title}
                    </span>
                    <span className="mt-0.5 block text-sm leading-6 text-muted-foreground">
                      {game.tagline}
                    </span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 text-brand-purple-text transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
