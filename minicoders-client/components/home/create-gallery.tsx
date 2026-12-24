import Link from "next/link";
import { ArrowRight, Code2, Gamepad2, Terminal } from "lucide-react";

import { getLessonBySlug, getTrackById } from "@/lib/learn";

import { Reveal } from "./reveal";
import { SectionTag } from "./section-tag";

const PROBLEMS = [
  "Print Hello World",
  "Count Vowels",
  "Reverse a String",
] as const;

export function CreateGallery() {
  const introLesson = getLessonBySlug("python-introduction");
  const jsTrack = getTrackById("javascript");

  return (
    <section
      id="create"
      className="relative overflow-hidden border-t-2 border-border bg-card/50 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-end gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionTag index="04">Things you can create</SectionTag>
            <h2 className="mt-5 font-heading text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl">
              Real projects,
              <span className="text-brand-purple-text"> built by writing code.</span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-muted-foreground lg:justify-self-end">
            From a first print statement to a playable platformer — every tile
            below is something you can open, run and remix on MiniCoders today.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* Feature game */}
          <Reveal className="lg:col-span-7">
            <Link
              href="/games/legends-of-code"
              className="group relative flex h-full min-h-[19rem] flex-col overflow-hidden rounded-2xl border-2 border-ink bg-code-surface p-6 text-code-foreground shadow-[5px_5px_0_0_var(--brand-purple)] transition-transform duration-300 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[8px_8px_0_0_var(--brand-purple)] sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-lg border border-code-foreground/20 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-code-foreground/75">
                  <Gamepad2 className="size-3.5 text-brand-yellow" />
                  Platformer game
                </span>
                <ArrowRight className="size-5 text-code-foreground transition-transform duration-300 group-hover:translate-x-1" />
              </div>

              <div className="relative mt-6 flex-1">
                <div className="relative inline-flex flex-col gap-2 font-mono text-xs text-code-foreground/80 sm:text-sm">
                  <span>
                    <span className="text-brand-yellow">if</span>{" "}
                    <span className="text-code-foreground/90">(slime.near())</span>{" "}
                    <span className="text-code-foreground/60">{"{"}</span>
                  </span>
                  <span className="pl-5">
                    <span className="text-code-foreground">hero</span>.
                    <span className="text-brand-yellow">attack</span>
                    <span className="text-brand-orange">()</span>
                  </span>
                  <span className="text-code-foreground/60">{"}"}</span>
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 bottom-0 h-28 w-44 opacity-90 transition-transform duration-500 group-hover:scale-105 sm:h-36 sm:w-56"
                >
                  <svg viewBox="0 0 220 140" className="h-full w-full">
                    <rect x="0" y="104" width="220" height="36" fill="var(--brand-purple)" opacity="0.9" />
                    <rect x="0" y="104" width="220" height="8" fill="var(--brand-lavender)" opacity="0.5" />
                    <rect x="24" y="66" width="64" height="38" fill="var(--brand-purple)" opacity="0.55" />
                    <rect x="24" y="66" width="64" height="6" fill="var(--brand-lavender)" opacity="0.65" />
                    <path
                      d="M178 34 l9 18 20 3 -14 14 3 20 -18 -9 -18 9 3 -20 -14 -14 20 -3 z"
                      fill="var(--brand-yellow)"
                      stroke="var(--brand-yellow)"
                      strokeWidth="2"
                    />
                    <rect x="92" y="88" width="7" height="16" fill="var(--brand-orange)" />
                    <rect x="150" y="70" width="4" height="34" fill="var(--brand-lavender)" />
                    <rect x="154" y="72" width="20" height="12" fill="var(--brand-orange)" />
                  </svg>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Legends of Code: The Lost Kingdom
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-code-foreground/70">
                  A real-time fantasy platformer where your code fights beside
                  you.
                </p>
              </div>
            </Link>
          </Reveal>

          {/* Lesson preview */}
          <Reveal delay={90} className="lg:col-span-5">
            <Link
              href={`/learn/${introLesson?.slug ?? "python-introduction"}`}
              className="group flex h-full flex-col justify-between rounded-2xl border-2 border-ink bg-card p-6 shadow-[5px_5px_0_0_var(--brand-lavender)] transition-transform duration-300 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[8px_8px_0_0_var(--brand-lavender)] sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-lg bg-brand-lavender/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-purple-text">
                  <Terminal className="size-3.5" />
                  First lesson
                </span>
                <ArrowRight className="size-5 text-brand-purple-text transition-transform duration-300 group-hover:translate-x-1" />
              </div>

              <div className="mt-6 overflow-hidden rounded-xl border-2 border-ink bg-code-surface font-mono text-[12px] text-code-foreground/85">
                <div className="border-b border-code-foreground/10 px-4 py-2 text-[10px] uppercase tracking-[0.14em] text-code-foreground/40">
                  hello.py
                </div>
                <div className="px-4 py-3">
                  <div>
                    <span className="text-brand-yellow">print</span>
                    <span className="text-code-foreground/60">(</span>
                    <span className="text-code-foreground">
                      &quot;Hello, MiniCoder!&quot;
                    </span>
                    <span className="text-code-foreground/60">)</span>
                  </div>
                  <div className="mt-2 border-t border-dashed border-code-foreground/15 pt-2 text-code-foreground/50">
                    Hello, MiniCoder!
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                  {introLesson?.title ?? "What is Python?"}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {introLesson?.summary ??
                    "Meet Python, the friendly language you will use to build things."}
                </p>
              </div>
            </Link>
          </Reveal>

          {/* Practice problems */}
          <Reveal delay={60} className="lg:col-span-4">
            <Link
              href="/problems"
              className="group flex h-full flex-col justify-between rounded-2xl border-2 border-ink bg-brand-yellow p-6 text-on-accent shadow-[5px_5px_0_0_var(--ink)] transition-transform duration-300 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[8px_8px_0_0_var(--ink)] sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-card/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
                  <Code2 className="size-3.5" />
                  Practice
                </span>
                <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
              </div>

              <ul className="mt-6 space-y-2.5 font-mono text-[12px] font-semibold">
                {PROBLEMS.map((problem, index) => (
                  <li
                    key={problem}
                    className="flex items-center justify-between gap-3 border-b border-ink/15 pb-2 last:border-b-0 last:pb-0"
                  >
                    <span>
                      {String(index + 1).padStart(2, "0")}. {problem}
                    </span>
                    <span className="rounded bg-card/70 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">
                      easy
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <h3 className="font-heading text-xl font-extrabold tracking-tight sm:text-2xl">
                  Solve a puzzle
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-foreground/75">
                  Bite-sized problems that grow from warm-ups to bigger
                  challenges.
                </p>
              </div>
            </Link>
          </Reveal>

          {/* Function Quest */}
          <Reveal delay={120} className="lg:col-span-8">
            <Link
              href="/games/function-quest"
              className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-ink bg-brand-lavender p-6 text-foreground shadow-[5px_5px_0_0_var(--brand-purple)] transition-transform duration-300 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[8px_8px_0_0_var(--brand-purple)] sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-card/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
                  <Gamepad2 className="size-3.5" />
                  Game
                </span>
                <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
              </div>

              <div className="mt-6 grid items-end gap-6 sm:grid-cols-[1.2fr_0.8fr]">
                <div>
                  <h3 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Function Quest
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-foreground/70">
                    Cast reusable spells to solve puzzles in an enchanted
                    castle.
                  </p>
                </div>
                <pre className="overflow-x-auto rounded-xl border-2 border-code-foreground/10 bg-code-surface px-4 py-3 font-mono text-[12px] leading-6 text-code-foreground transition-transform duration-500 group-hover:-translate-y-1">
                  <code>{`cast("open", door)\ncast("open", gate)`}</code>
                </pre>
              </div>
            </Link>
          </Reveal>

          {/* JavaScript track */}
          <Reveal delay={80} className="lg:col-span-5">
            <Link
              href={`/learn/${
                jsTrack?.lessons[0]?.slug ?? "javascript-introduction"
              }`}
              className="group flex h-full flex-col justify-between rounded-2xl border-2 border-ink bg-card p-6 shadow-[5px_5px_0_0_var(--brand-yellow)] transition-transform duration-300 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[8px_8px_0_0_var(--brand-yellow)] sm:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-lg bg-brand-yellow/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-foreground">
                  Web course
                </span>
                <ArrowRight className="size-5 text-brand-purple-text transition-transform duration-300 group-hover:translate-x-1" />
              </div>

              <div className="mt-6">
                <h3 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
                  Make pages come alive
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {jsTrack?.description ??
                    "Variables, types, conditions, loops, arrays and objects in the language every browser understands."}
                </p>
              </div>
            </Link>
          </Reveal>

          {/* Robot Rescue */}
          <Reveal delay={140} className="lg:col-span-7">
            <Link
              href="/games/robot-rescue"
              className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-ink bg-brand-orange p-6 text-on-accent shadow-[5px_5px_0_0_var(--ink)] transition-transform duration-300 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[8px_8px_0_0_var(--ink)] sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-card/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
                  <Gamepad2 className="size-3.5" />
                  Logic game
                </span>
                <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
              </div>

              <div className="mt-6 grid items-end gap-6 sm:grid-cols-[1fr_auto]">
                <div>
                  <h3 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Robot Rescue
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-foreground/75">
                    Program a factory robot to dodge lasers and save its
                    friends.
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-xl border-2 border-ink bg-card px-4 py-3 font-mono text-xs font-semibold text-foreground shadow-[3px_3px_0_0_var(--ink)]">
                  <span className="text-brand-purple-text">if</span> laser
                  <span className="text-brand-purple-text">:</span> wait
                </div>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
