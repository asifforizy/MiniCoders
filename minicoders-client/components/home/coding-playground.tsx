"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, RotateCcw } from "lucide-react";
import gsap from "gsap";

import { SectionTag } from "./section-tag";

const SIDE = 120;
const PATH_LENGTH = SIDE * 4;

const CODE_LINES: { indent: number; tokens: { text: string; tone: string }[] }[] =
  [
    {
      indent: 0,
      tokens: [
        { text: "import", tone: "text-brand-orange" },
        { text: " turtle", tone: "text-code-foreground/85" },
      ],
    },
    { indent: 0, tokens: [] },
    {
      indent: 0,
      tokens: [
        { text: "pen", tone: "text-code-foreground/90" },
        { text: " = ", tone: "text-code-foreground/50" },
        { text: "turtle", tone: "text-code-foreground/85" },
        { text: ".", tone: "text-code-foreground/45" },
        { text: "Turtle", tone: "text-brand-yellow" },
        { text: "()", tone: "text-code-foreground/55" },
      ],
    },
    { indent: 0, tokens: [] },
    {
      indent: 0,
      tokens: [
        { text: "for", tone: "text-brand-orange" },
        { text: " side ", tone: "text-code-foreground/85" },
        { text: "in", tone: "text-brand-orange" },
        { text: " ", tone: "text-code-foreground/85" },
        { text: "range", tone: "text-brand-yellow" },
        { text: "(4):", tone: "text-code-foreground/70" },
      ],
    },
    {
      indent: 1,
      tokens: [
        { text: "pen", tone: "text-code-foreground/90" },
        { text: ".", tone: "text-code-foreground/45" },
        { text: "forward", tone: "text-brand-yellow" },
        { text: "(120)", tone: "text-brand-orange" },
      ],
    },
    {
      indent: 1,
      tokens: [
        { text: "pen", tone: "text-code-foreground/90" },
        { text: ".", tone: "text-code-foreground/45" },
        { text: "right", tone: "text-brand-yellow" },
        { text: "(90)", tone: "text-brand-orange" },
      ],
    },
  ];

// Square perimeter for the pen preview (matches 120px sides).
const CORNERS = [
  { x: 110, y: 70 },
  { x: 230, y: 70 },
  { x: 230, y: 190 },
  { x: 110, y: 190 },
  { x: 110, y: 70 },
] as const;

type RunState = "idle" | "running" | "complete";

export function CodingPlayground() {
  const stageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const startedRef = useRef(false);
  const [runState, setRunState] = useState<RunState>("idle");

  const setActiveLine = useCallback((active: number | null) => {
    const stage = stageRef.current;
    if (!stage) return;

    stage
      .querySelectorAll<HTMLElement>("[data-code-line]")
      .forEach((line, index) => {
        line.classList.toggle("is-active", index === active);
      });
  }, []);

  const resetStage = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const path = stage.querySelector<SVGPathElement>(".playground-path");
    const pen = stage.querySelector<SVGGElement>(".playground-pen");
    const badge = stage.querySelector<HTMLElement>(".playground-done");

    if (path) gsap.set(path, { strokeDashoffset: PATH_LENGTH });
    if (pen) gsap.set(pen, { x: 0, y: 0 });
    if (badge) gsap.set(badge, { opacity: 0, y: 6 });
    setActiveLine(null);
  }, [setActiveLine]);

  // Animate the pen along absolute corners with a small helper timeline.
  const runWithPen = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    timelineRef.current?.kill();
    timelineRef.current = null;
    resetStage();
    setRunState("running");

    const path = stage.querySelector<SVGPathElement>(".playground-path");
    const pen = stage.querySelector<SVGGElement>(".playground-pen");
    const badge = stage.querySelector<HTMLElement>(".playground-done");

    if (!path || !pen) {
      setRunState("idle");
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;

    if (reduced) {
      gsap.set(path, { strokeDashoffset: 0 });
      gsap.set(pen, {
        x: CORNERS[4].x - CORNERS[0].x,
        y: CORNERS[4].y - CORNERS[0].y,
      });
      if (badge) gsap.set(badge, { opacity: 1, y: 0 });
      setActiveLine(null);
      setRunState("complete");
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: "power1.inOut" },
      onComplete: () => setRunState("complete"),
    });
    timelineRef.current = tl;

    let dash = PATH_LENGTH;
    let offsetX = 0;
    let offsetY = 0;

    for (let side = 0; side < 4; side += 1) {
      const from = CORNERS[side];
      const to = CORNERS[side + 1];
      offsetX += to.x - from.x;
      offsetY += to.y - from.y;
      dash -= SIDE;

      tl.call(() => setActiveLine(5))
        .to(path, { strokeDashoffset: dash, duration: 0.45 }, "+=0.03")
        .to(pen, { x: offsetX, y: offsetY, duration: 0.45 }, "<")
        .call(() => setActiveLine(6))
        .to({}, { duration: 0.2 });
    }

    tl.call(() => setActiveLine(null)).add(() => {
      if (badge) {
        gsap.to(badge, {
          opacity: 1,
          y: 0,
          duration: 0.3,
          ease: "back.out(1.4)",
        });
      }
    });
  }, [resetStage, setActiveLine]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    resetStage();

    const observer = new IntersectionObserver(
      (entries) => {
        if (startedRef.current) return;
        if (!entries.some((entry) => entry.isIntersecting)) return;
        startedRef.current = true;
        runWithPen();
        observer.disconnect();
      },
      { threshold: 0.35 },
    );

    observer.observe(stage);

    return () => {
      observer.disconnect();
      timelineRef.current?.kill();
    };
  }, [resetStage, runWithPen]);

  const running = runState === "running";
  const complete = runState === "complete";

  return (
    <section
      id="code"
      className="relative overflow-hidden border-t-2 border-border bg-background py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SectionTag index="01">Inside the editor</SectionTag>
            <h2 className="mt-5 max-w-2xl font-heading text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl">
              Type a line.
              <span className="block text-brand-purple-text">
                Watch it happen.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-muted-foreground lg:justify-self-end">
            Every MiniCoders lesson pairs short, readable code with something
            you can actually see. Change a number, run it again, and the result
            changes with you.
          </p>
        </div>

        <div
          ref={stageRef}
          className="relative mt-12 grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-0"
        >
          {/* Code editor */}
          <div className="relative z-10 overflow-hidden rounded-2xl border-2 border-ink bg-code-surface text-code-foreground shadow-[8px_8px_0_0_var(--brand-lavender)] lg:rounded-r-none">
            <div className="flex items-center justify-between border-b border-code-foreground/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-brand-orange" />
                <span className="size-2.5 rounded-full bg-brand-yellow" />
                <span className="size-2.5 rounded-full bg-brand-lavender" />
              </div>
              <span className="font-mono text-[11px] font-semibold tracking-wide text-code-foreground/45">
                square.py
              </span>
            </div>

            <div className="px-4 py-5 font-mono text-[13px] leading-7 sm:px-6 sm:text-sm">
              {CODE_LINES.map((line, index) => (
                <div
                  key={index}
                  data-code-line=""
                  className="playground-line -mx-2 flex min-h-7 items-center gap-3 rounded px-2 transition-colors duration-200"
                >
                  <span className="w-4 shrink-0 select-none text-right text-[11px] text-code-foreground/25">
                    {index + 1}
                  </span>
                  <span
                    className="whitespace-pre"
                    style={{ paddingLeft: `${line.indent * 1.25}rem` }}
                  >
                    {line.tokens.length === 0
                      ? " "
                      : line.tokens.map((token, tokenIndex) => (
                          <span key={tokenIndex} className={token.tone}>
                            {token.text}
                          </span>
                        ))}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-code-foreground/10 px-4 py-3 sm:px-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-code-foreground/40">
                Python
              </span>
              <button
                type="button"
                onClick={runWithPen}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-brand-yellow px-3.5 py-1.5 text-xs font-extrabold text-on-accent shadow-[3px_3px_0_0_var(--brand-purple)] transition-transform duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_var(--brand-purple)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-wait disabled:opacity-80"
              >
                {running ? (
                  <>
                    <Play className="size-3.5 fill-current" />
                    Running
                  </>
                ) : complete ? (
                  <>
                    <RotateCcw className="size-3.5" />
                    Run again
                  </>
                ) : (
                  <>
                    <Play className="size-3.5 fill-current" />
                    Run code
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Visual output */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-ink bg-card lg:rounded-l-none lg:border-l-0">
            <div className="flex items-center justify-between px-5 pb-0 pt-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Output
              </span>
              <span className="rounded-md bg-brand-lavender/60 px-2 py-0.5 font-mono text-[10px] font-bold text-brand-purple-text">
                turtle canvas
              </span>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-4 py-3">
              <svg
                viewBox="0 0 340 250"
                className="h-auto w-full max-w-[22rem]"
                role="img"
                aria-label="A purple square being drawn one side at a time by a turtle pen"
              >
                <defs>
                  <pattern
                    id="playground-grid"
                    width="22"
                    height="22"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 22 0 L 0 0 0 22"
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="340" height="250" fill="url(#playground-grid)" />

                <path
                  className="playground-path"
                  d="M 110 70 H 230 V 190 H 110 Z"
                  fill="none"
                  stroke="var(--brand-purple)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={PATH_LENGTH}
                  strokeDashoffset={PATH_LENGTH}
                />

                <g className="playground-pen" transform="translate(110 70)">
                  <circle
                    r="10"
                    fill="var(--brand-orange)"
                    stroke="var(--ink)"
                    strokeWidth="2.5"
                  />
                  <circle r="3.5" fill="var(--card)" />
                </g>
              </svg>

              <div className="playground-done pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 rounded-lg border-2 border-ink bg-brand-yellow px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-on-accent shadow-[3px_3px_0_0_var(--ink)] opacity-0">
                4 sides drawn
              </div>
            </div>

            <div className="border-t-2 border-border px-5 py-4">
              <p className="text-sm leading-6 text-muted-foreground">
                One loop, four identical turns — and a square appears. This is
                the same idea behind every coding challenge on MiniCoders.
              </p>
              <Link
                href="/problems"
                className="group mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple-text transition-colors hover:text-foreground"
              >
                Explore coding challenges
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
