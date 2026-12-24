"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const stats = [
  { value: 50, suffix: "+", label: "Game levels", color: "text-brand-purple-text" },
  {
    value: 200,
    suffix: "+",
    label: "Practice problems",
    color: "text-accent-text",
  },
  {
    value: 100,
    suffix: "%",
    label: "Beginner friendly",
    color: "text-warning",
  },
];

const PIP_PALETTE: Record<string, string> = {
  o: "#241b3a",
  p: "#7650e8",
  w: "#fff7e6",
  e: "#241b3a",
  y: "#ffb900",
  b: "#ff8548",
  d: "#4b2fa8",
};

const PIP_ROWS = [
  "................",
  ".......yy.......",
  ".......oo.......",
  "...oooooooooo...",
  "..oppppppppppo..",
  "..opwwwwwwwwpo..",
  "..opweewweewpo..",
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

const STAR_PALETTE: Record<string, string> = {
  l: "#ffe066",
  y: "#ffb900",
  o: "#ff8548",
};

const STAR_ROWS = [
  "....l....",
  "...lyy...",
  ".lyyyyyy.",
  ".lyyyyyo.",
  "..lyyyo..",
  "...yyo...",
  "..yo.yo..",
  ".yo...yo.",
  ".........",
] as const;

const CODE_LINES: {
  tokens: { text: string; className: string }[];
}[] = [
  {
    tokens: [{ text: "// guide Pip to the star", className: "text-code-foreground/40" }],
  },
  {
    tokens: [
      { text: "pip", className: "text-code-foreground/85" },
      { text: ".", className: "text-code-foreground/45" },
      { text: "moveRight", className: "text-brand-purple-text" },
      { text: "(3)", className: "text-warning" },
    ],
  },
  {
    tokens: [
      { text: "pip", className: "text-code-foreground/85" },
      { text: ".", className: "text-code-foreground/45" },
      { text: "jump", className: "text-brand-purple-text" },
      { text: "()", className: "text-code-foreground/55" },
    ],
  },
  {
    tokens: [
      { text: "pip", className: "text-code-foreground/85" },
      { text: ".", className: "text-code-foreground/45" },
      { text: "collectStar", className: "text-brand-purple-text" },
      { text: "()", className: "text-code-foreground/55" },
    ],
  },
];

type RunState = "idle" | "running" | "complete";

function PixelArt({
  rows,
  palette,
  x,
  y,
  size,
  className,
}: {
  rows: readonly string[];
  palette: Record<string, string>;
  x: number;
  y: number;
  size: number;
  className?: string;
}) {
  const width = rows[0]?.length ?? 1;
  const height = rows.length;
  const scale = size / Math.max(width, height);

  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      shapeRendering="crispEdges"
      className={className}
    >
      {rows.flatMap((row, rowIndex) =>
        row.split("").map((char, columnIndex) => {
          const fill = palette[char];
          if (!fill) return null;

          return (
            <rect
              key={`${columnIndex}-${rowIndex}`}
              x={columnIndex}
              y={rowIndex}
              width={1}
              height={1}
              fill={fill}
            />
          );
        }),
      )}
    </g>
  );
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const autoRunRef = useRef<gsap.core.Tween | null>(null);
  const runTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const starCountRef = useRef<HTMLSpanElement | null>(null);
  const [runState, setRunState] = useState<RunState>("idle");

  const resetScene = useCallback((section: HTMLElement) => {
    const pip = section.querySelector<SVGGElement>(".hero-pip-mover");
    const star = section.querySelector<SVGGElement>(".hero-star-mover");
    const highlight = section.querySelector<HTMLElement>(
      ".hero-code-highlight",
    );
    const badge = section.querySelector<HTMLElement>(
      ".hero-complete-badge",
    );
    const burst = section.querySelector<SVGGElement>(".hero-burst");

    if (pip) gsap.set(pip, { x: 0, y: 0 });
    if (star) {
      gsap.set(star, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 });
    }
    if (highlight) gsap.set(highlight, { y: 0, opacity: 0.9 });
    if (badge) gsap.set(badge, { opacity: 0, scale: 0.75, y: 6 });
    if (burst) gsap.set(burst, { opacity: 0, scale: 0.4 });
    if (starCountRef.current) starCountRef.current.textContent = "0";
  }, []);

  const runAdventure = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;

    autoRunRef.current?.kill();
    autoRunRef.current = null;
    runTimelineRef.current?.kill();
    runTimelineRef.current = null;

    resetScene(section);
    setRunState("running");

    const pip = section.querySelector<SVGGElement>(".hero-pip-mover");
    const star = section.querySelector<SVGGElement>(".hero-star-mover");
    const highlight = section.querySelector<HTMLElement>(
      ".hero-code-highlight",
    );
    const badge = section.querySelector<HTMLElement>(".hero-complete-badge");
    const burst = section.querySelector<SVGGElement>(".hero-burst");

    if (!pip || !star || !highlight || !badge) {
      setRunState("idle");
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(pip, { x: 284, y: -52 });
      gsap.set(star, { opacity: 0, scale: 0.2 });
      gsap.set(highlight, { y: 72, opacity: 0.5 });
      gsap.set(badge, { opacity: 1, scale: 1, y: 0 });
      if (starCountRef.current) starCountRef.current.textContent = "1";
      setRunState("complete");
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      onComplete: () => setRunState("complete"),
    });
    runTimelineRef.current = tl;

    tl.to(highlight, { y: 24, duration: 0.2 }, 0)
      // Hop across the meadow
      .to(pip, { x: 100, duration: 0.5, ease: "power1.inOut" }, 0.05)
      .to(pip, { y: -46, duration: 0.24, ease: "power2.out" }, 0.05)
      .to(pip, { y: 0, duration: 0.26, ease: "power2.in" }, 0.29)
      // Jump up onto the platform
      .to(highlight, { y: 48, duration: 0.2 }, 0.54)
      .to(pip, { x: 260, duration: 0.58, ease: "power1.inOut" }, 0.58)
      .to(pip, { y: -84, duration: 0.28, ease: "power2.out" }, 0.58)
      .to(pip, { y: -52, duration: 0.3, ease: "power1.inOut" }, 0.86)
      // Collect the star
      .to(highlight, { y: 72, duration: 0.2 }, 1.16)
      .to(pip, { x: 284, duration: 0.3, ease: "power1.out" }, 1.16)
      .to(
        pip,
        { y: -59, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out" },
        1.16,
      )
      .to(
        star,
        {
          scale: 0.2,
          y: -28,
          rotation: 160,
          opacity: 0,
          duration: 0.36,
          ease: "back.in(1.6)",
        },
        1.42,
      )
      .call(
        () => {
          if (starCountRef.current) starCountRef.current.textContent = "1";
        },
        undefined,
        1.48,
      );

    if (burst) {
      tl.fromTo(
        burst,
        { opacity: 1, scale: 0.4 },
        { opacity: 0, scale: 1.9, duration: 0.5, ease: "power2.out" },
        1.42,
      );
    }

    tl.fromTo(
      badge,
      { opacity: 0, scale: 0.75, y: 8 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.42,
        ease: "back.out(2.2)",
      },
      1.62,
    ).to(highlight, { opacity: 0.5, duration: 0.2 }, 1.62);
  }, [resetScene]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const highlight = section.querySelector<HTMLElement>(
          ".hero-code-highlight",
        );
        const counters = gsap.utils.toArray<HTMLElement>(
          "[data-hero-count]",
          section,
        );

        if (highlight) gsap.set(highlight, { opacity: 0.9 });

        const entry = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => {
            autoRunRef.current = gsap.delayedCall(0.55, runAdventure);
          },
        });

        entry
          .from(".hero-pill", {
            y: 14,
            opacity: 0,
            duration: 0.45,
          })
          .from(
            ".hero-word",
            {
              y: 28,
              opacity: 0,
              duration: 0.62,
              stagger: 0.055,
            },
            "-=0.24",
          )
          .from(
            ".hero-underline",
            {
              scaleX: 0,
              opacity: 0,
              transformOrigin: "left center",
              duration: 0.45,
              ease: "power2.out",
            },
            "-=0.24",
          )
          .from(
            ".hero-copy",
            {
              y: 16,
              opacity: 0,
              duration: 0.5,
            },
            "-=0.34",
          )
          .from(
            ".hero-cta",
            {
              y: 14,
              opacity: 0,
              duration: 0.4,
              stagger: 0.08,
            },
            "-=0.3",
          )
          .from(
            ".hero-trust-item",
            {
              y: 8,
              opacity: 0,
              duration: 0.3,
              stagger: 0.05,
            },
            "-=0.22",
          )
          .from(
            ".hero-console",
            {
              y: 42,
              opacity: 0,
              scale: 0.95,
              duration: 0.82,
              ease: "power3.out",
            },
            "-=0.52",
          )
          .from(
            ".hero-pixel-pop",
            {
              scale: 0,
              opacity: 0,
              duration: 0.45,
              stagger: 0.08,
              ease: "back.out(2.2)",
            },
            "-=0.42",
          )
          .from(
            ".hero-code-line",
            {
              x: -10,
              opacity: 0,
              duration: 0.3,
              stagger: 0.06,
            },
            "-=0.34",
          )
          .addLabel("stats")
          .from(
            ".hero-stat",
            {
              y: 12,
              opacity: 0,
              duration: 0.4,
              stagger: 0.08,
            },
            "stats",
          );

        counters.forEach((el) => {
          const end = Number(el.dataset.heroCount ?? 0);
          const state = { value: 0 };

          entry.to(
            state,
            {
              value: end,
              duration: 1,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = `${Math.round(state.value)}`;
              },
              onComplete: () => {
                el.textContent = `${end}`;
              },
            },
            "stats",
          );
        });

        // Subtle ambient motion
        gsap.to(".hero-pip-idle", {
          y: -2.5,
          duration: 1.1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".hero-star-idle", {
          rotation: 8,
          scale: 1.06,
          duration: 1.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".hero-cloud-a", {
          x: 12,
          duration: 9,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".hero-cloud-b", {
          x: -14,
          duration: 11,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".hero-flag-wave", {
          rotation: 3,
          transformOrigin: "left center",
          duration: 1.3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.utils
          .toArray<HTMLElement>(".hero-float", section)
          .forEach((el, index) => {
            gsap.to(el, {
              y: index % 2 === 0 ? -7 : 6,
              duration: 3 + index * 0.45,
              delay: 1.4 + index * 0.2,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          });

        // Gentle pointer parallax on stickers + console tilt
        const consoleEl = section.querySelector<HTMLElement>(
          ".hero-console",
        );
        let tiltX: ((value: number) => void) | null = null;
        let tiltY: ((value: number) => void) | null = null;

        if (consoleEl) {
          gsap.set(consoleEl, { transformPerspective: 1100 });
          tiltX = gsap.quickTo(consoleEl, "rotationX", {
            duration: 0.65,
            ease: "power3.out",
          });
          tiltY = gsap.quickTo(consoleEl, "rotationY", {
            duration: 0.65,
            ease: "power3.out",
          });
        }

        const parallaxItems = gsap.utils
          .toArray<HTMLElement>(".hero-parallax", section)
          .map((el) => ({
            x: gsap.quickTo(el, "x", { duration: 0.65, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 0.65, ease: "power3.out" }),
            depth: Number(el.dataset.depth ?? 16),
          }));

        const handlePointerMove = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;

          const rect = section.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;

          parallaxItems.forEach(({ x, y, depth }) => {
            x(px * depth);
            y(py * depth);
          });

          if (tiltX && tiltY) {
            tiltX(-py * 2.6);
            tiltY(px * 3.2);
          }
        };

        const handlePointerLeave = () => {
          parallaxItems.forEach(({ x, y }) => {
            x(0);
            y(0);
          });
          if (tiltX && tiltY) {
            tiltX(0);
            tiltY(0);
          }
        };

        section.addEventListener("pointermove", handlePointerMove);
        section.addEventListener("pointerleave", handlePointerLeave);

        return () => {
          section.removeEventListener("pointermove", handlePointerMove);
          section.removeEventListener("pointerleave", handlePointerLeave);
        };
      });

      return () => {
        autoRunRef.current?.kill();
        autoRunRef.current = null;
        runTimelineRef.current?.kill();
        runTimelineRef.current = null;
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  const running = runState === "running";
  const complete = runState === "complete";

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="hero-dot-grid pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:pb-20 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
          {/* Left: story + CTAs */}
          <div className="relative z-10 flex flex-col items-start text-left">
            <div className="hero-pill inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-brand-lavender px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground shadow-[3px_3px_0_0_var(--brand-purple)] sm:text-xs">
              <Sparkles className="size-3.5 shrink-0 text-brand-purple-text dark:text-brand-yellow" />
              Coding adventures for kids
            </div>

            <h1
              aria-label="Learning to code should feel like play."
              className="mt-6 font-heading text-[2.45rem] font-extrabold leading-[1.05] tracking-[-0.045em] text-foreground sm:text-[3.4rem] lg:text-[3.55rem] xl:text-[4.1rem]"
            >
              <span className="block">
                {["Learning", "to", "code"].map((word) => (
                  <span
                    key={word}
                    aria-hidden="true"
                    className="hero-word mr-[0.2em] inline-block"
                  >
                    {word}
                  </span>
                ))}
              </span>
              <span className="mt-1 block">
                {["should", "feel", "like"].map((word) => (
                  <span
                    key={word}
                    aria-hidden="true"
                    className="hero-word mr-[0.2em] inline-block"
                  >
                    {word}
                  </span>
                ))}
                <span
                  aria-hidden="true"
                  className="hero-word relative inline-block text-brand-purple-text"
                >
                  play.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 14"
                    preserveAspectRatio="none"
                    className="hero-underline absolute -bottom-2 left-0 h-3 w-full overflow-visible sm:-bottom-2.5 sm:h-3.5"
                  >
                    <path
                      d="M3 10C38 3 92 2 177 8"
                      fill="none"
                      stroke="var(--brand-orange)"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p className="hero-copy mt-6 max-w-[33rem] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Turn screen time into building time. Kids guide a pixel hero,
              solve playful challenges and pick up real programming skills —
              one level at a time.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <div className="hero-cta w-full sm:w-auto">
                <Link
                  href="/games"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-brand-purple px-6 py-3.5 text-[15px] font-bold text-brand-foreground shadow-[4px_4px_0_0_var(--brand-orange)] transition-all duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)] active:translate-x-1 active:translate-y-1 active:shadow-none sm:w-auto"
                >
                  Start your first level
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>

              <div className="hero-cta w-full sm:w-auto">
                <Link
                  href="/problems"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-card px-6 py-3.5 text-[15px] font-bold text-foreground shadow-[4px_4px_0_0_var(--brand-purple)] transition-all duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-purple)] active:translate-x-1 active:translate-y-1 active:shadow-none sm:w-auto"
                >
                  <span className="flex size-6 items-center justify-center rounded-md bg-brand-purple/10 text-brand-purple-text transition-transform duration-200 group-hover:scale-110">
                    <Play className="size-3.5 fill-current" />
                  </span>
                  Try a problem
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-semibold text-muted-foreground sm:text-sm">
              {["No setup needed", "Works in your browser", "Free to start"].map(
                (item) => (
                  <span
                    key={item}
                    className="hero-trust-item inline-flex items-center gap-1.5"
                  >
                    <Check className="size-4 shrink-0 text-brand-purple-text" />
                    {item}
                  </span>
                ),
              )}
            </div>
          </div>

          {/* Right: animated coding adventure */}
          <div className="hero-visual relative mx-auto w-full max-w-[33rem] lg:max-w-none">
            <div className="hero-console relative">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rotate-[2.2deg] rounded-[2rem] border-2 border-brand-purple/15 bg-brand-lavender/80 sm:-inset-4"
              />

              <div className="relative z-10 overflow-hidden rounded-[1.6rem] border-2 border-ink bg-card shadow-[9px_9px_0_0_var(--brand-purple)]">
                {/* Adventure header */}
                <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-brand-yellow px-4 py-3 text-on-accent">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid size-6 shrink-0 place-items-center rounded-md border-2 border-ink bg-card">
                      <Sparkles className="size-3.5 text-brand-purple-text" />
                    </span>
                    <span className="truncate text-sm font-extrabold tracking-tight">
                      Star Trail
                    </span>
                    <span className="hidden shrink-0 rounded-md border border-ink/25 bg-card/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] sm:inline">
                      Level 3
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-xs font-extrabold">
                    <Star className="size-3.5 fill-current" />
                    <span ref={starCountRef}>0</span>
                    <span className="text-foreground/60">/ 1</span>
                  </div>
                </div>

                {/* Game scene */}
                <div className="relative overflow-hidden bg-[#d8f1ff]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 520 270"
                    className="block h-auto w-full"
                  >
                    {/* Sky + sun */}
                    <rect width="520" height="270" fill="#d8f1ff" />
                    <g fill="#ffb900">
                      <rect x="438" y="34" width="32" height="32" />
                      <rect x="430" y="42" width="48" height="16" />
                      <rect x="446" y="26" width="16" height="48" />
                    </g>

                    {/* Pixel clouds */}
                    <g
                      className="hero-cloud-a"
                      fill="#ffffff"
                      opacity="0.92"
                    >
                      <rect x="58" y="50" width="72" height="16" />
                      <rect x="70" y="38" width="46" height="14" />
                      <rect x="46" y="64" width="96" height="12" />
                    </g>
                    <g
                      className="hero-cloud-b"
                      fill="#ffffff"
                      opacity="0.78"
                    >
                      <rect x="286" y="62" width="58" height="12" />
                      <rect x="298" y="50" width="34" height="14" />
                      <rect x="276" y="72" width="78" height="10" />
                    </g>

                    {/* Meadow ground + floating platform */}
                    <rect x="0" y="220" width="520" height="50" fill="#63cc82" />
                    <rect x="0" y="220" width="520" height="10" fill="#93e6a2" />
                    <rect
                      x="0"
                      y="220"
                      width="520"
                      height="50"
                      fill="url(#groundDots)"
                      opacity="0.22"
                    />
                    <defs>
                      <pattern
                        id="groundDots"
                        width="26"
                        height="26"
                        patternUnits="userSpaceOnUse"
                      >
                        <rect
                          x="0"
                          y="0"
                          width="10"
                          height="6"
                          fill="#2f8f58"
                        />
                      </pattern>
                    </defs>

                    {/* Grass tufts */}
                    <g fill="#3fae6c">
                      <rect x="40" y="206" width="4" height="14" />
                      <rect x="34" y="212" width="4" height="8" />
                      <rect x="46" y="212" width="4" height="8" />
                      <rect x="150" y="208" width="4" height="12" />
                      <rect x="144" y="214" width="4" height="6" />
                      <rect x="156" y="214" width="4" height="6" />
                      <rect x="492" y="210" width="4" height="10" />
                      <rect x="486" y="214" width="4" height="6" />
                    </g>

                    <rect x="324" y="166" width="150" height="20" fill="#63cc82" />
                    <rect x="324" y="166" width="150" height="7" fill="#93e6a2" />
                    <rect x="324" y="186" width="150" height="5" fill="#3fae6c" />

                    {/* Goal flag */}
                    <g transform="translate(462 108)">
                      <rect x="0" y="0" width="4" height="58" fill="#3d2668" />
                      <g className="hero-flag-wave">
                        <rect x="4" y="4" width="28" height="17" fill="#ff8548" />
                        <rect x="4" y="4" width="10" height="17" fill="#ffb900" />
                      </g>
                    </g>

                    {/* Star collectible */}
                    <g transform="translate(384 112)">
                      <g className="hero-star-mover">
                        <g className="hero-star-idle">
                          <PixelArt
                            rows={STAR_ROWS}
                            palette={STAR_PALETTE}
                            x={0}
                            y={0}
                            size={32}
                          />
                        </g>
                      </g>
                    </g>

                    {/* Pickup sparkle burst */}
                    <g transform="translate(400 126)">
                      <g className="hero-burst" style={{ opacity: 0 }}>
                        <rect x="-42" y="-4" width="10" height="10" fill="#ffb900" />
                        <rect x="32" y="-22" width="8" height="8" fill="#ff8548" />
                        <rect x="14" y="-42" width="10" height="10" fill="#ffb900" />
                        <rect x="-18" y="28" width="8" height="8" fill="#ff8548" />
                        <rect x="34" y="16" width="8" height="8" fill="#ffb900" />
                      </g>
                    </g>

                    {/* Pip the pixel hero */}
                    <g transform="translate(86 162)">
                      <g className="hero-pip-mover">
                        <ellipse
                          cx="28"
                          cy="56"
                          rx="19"
                          ry="4"
                          fill="#151020"
                          opacity="0.16"
                        />
                        <g className="hero-pip-idle">
                          <PixelArt
                            rows={PIP_ROWS}
                            palette={PIP_PALETTE}
                            x={0}
                            y={0}
                            size={56}
                          />
                        </g>
                      </g>
                    </g>
                  </svg>

                  {/* Completion toast */}
                  <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                    <div className="hero-complete-badge inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-brand-yellow px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-on-accent opacity-0 shadow-[3px_3px_0_0_var(--ink)] sm:text-xs">
                      <Sparkles className="size-3.5" />
                      Level complete!
                    </div>
                  </div>
                </div>

                {/* Code strip */}
                <div className="border-t-2 border-code-foreground/10 bg-code-surface px-4 py-3.5 text-code-foreground">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] font-semibold tracking-wide text-code-foreground/45">
                      hero.js
                    </span>
                    <button
                      type="button"
                      onClick={runAdventure}
                      disabled={running}
                      className="inline-flex min-w-[6.6rem] items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-brand-yellow px-3 py-1 text-xs font-extrabold text-on-accent shadow-[3px_3px_0_0_var(--brand-purple)] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_var(--brand-purple)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-wait disabled:opacity-85"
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

                  <div className="hero-code-body relative font-mono text-[12px] leading-6 text-code-foreground/85 sm:text-[13px]">
                    <div className="hero-code-highlight pointer-events-none absolute inset-x-0 top-0 h-6 bg-code-foreground/[0.09] opacity-0" />
                    {CODE_LINES.map((line, index) => (
                      <div
                        key={index}
                        className="hero-code-line relative flex gap-3 whitespace-nowrap"
                      >
                        <span className="w-3 shrink-0 select-none text-right text-code-foreground/25">
                          {index + 1}
                        </span>
                        <span>
                          {line.tokens.map((token, tokenIndex) => (
                            <span
                              key={tokenIndex}
                              className={token.className}
                            >
                              {token.text}
                            </span>
                          ))}
                          {index === CODE_LINES.length - 1 && (
                            <span className="hero-caret ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-[#c9b3ff]" />
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating stickers */}
              <div
                aria-hidden="true"
                className="hero-parallax pointer-events-none absolute -right-2 -top-7 z-20 sm:-right-5 sm:-top-8"
                data-depth="18"
              >
                <div className="hero-float">
                  <span className="hero-pixel-pop flex size-10 rotate-6 items-center justify-center rounded-xl border-2 border-ink bg-brand-yellow text-on-accent shadow-[3px_3px_0_0_var(--ink)] sm:size-12">
                    <Star className="size-5 fill-current sm:size-6" />
                  </span>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="hero-parallax pointer-events-none absolute -bottom-5 -left-3 z-20 sm:-left-6"
                data-depth="26"
              >
                <div className="hero-float">
                  <span className="hero-pixel-pop flex h-10 -rotate-6 items-center justify-center rounded-xl border-2 border-ink bg-brand-purple px-2.5 font-mono text-sm font-extrabold text-brand-foreground shadow-[3px_3px_0_0_var(--ink)] sm:h-11 sm:px-3">
                    {"</>"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="relative z-10 mt-14 border-t-2 border-dashed border-border pt-6 sm:mt-16">
          <div className="grid grid-cols-3 gap-4 sm:max-w-2xl sm:gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="hero-stat">
                <div className="flex items-baseline text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">
                  <span
                    className={`font-heading ${stat.color}`}
                    data-hero-count={stat.value}
                  >
                    {stat.value}
                  </span>
                  <span className={`font-heading ${stat.color}`}>
                    {stat.suffix}
                  </span>
                </div>
                <div className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
