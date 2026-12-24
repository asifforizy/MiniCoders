"use client";

import { useRef } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Binary,
  Braces,
  Check,
  CodeXml,
  Cpu,
  Gamepad2,
  GitBranch,
  Play,
  Sparkles,
  Star,
  Terminal,
  Trophy,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const stats = [
  { value: 50, suffix: "+", label: "Game levels", color: "text-brand-purple" },
  {
    value: 200,
    suffix: "+",
    label: "Practice problems",
    color: "text-brand-orange",
  },
  {
    value: 100,
    suffix: "%",
    label: "Beginner friendly",
    color: "text-brand-yellow",
  },
];

const floatingIcons: {
  icon: LucideIcon;
  position: string;
  tile: string;
  rotate: number;
  depth: number;
}[] = [
  {
    icon: CodeXml,
    position: "-left-3 -top-4 sm:-left-8 sm:-top-6",
    tile: "border-white/15 bg-brand-purple text-white",
    rotate: -8,
    depth: 26,
  },
  {
    icon: Terminal,
    position: "-right-3 -top-3 sm:-right-7 sm:-top-5",
    tile: "border-white/15 bg-brand-yellow text-ink",
    rotate: 6,
    depth: 18,
  },
  {
    icon: Braces,
    position: "-left-4 top-[24%] sm:-left-10",
    tile: "border-border/70 bg-card text-brand-orange",
    rotate: -5,
    depth: 32,
  },
  {
    icon: Cpu,
    position: "-right-4 top-[44%] sm:-right-10",
    tile: "border-white/15 bg-brand-orange text-white",
    rotate: 8,
    depth: 28,
  },
  {
    icon: Binary,
    position: "-left-2 bottom-[22%] sm:-left-6",
    tile: "border-white/15 bg-brand-purple-soft text-white",
    rotate: 5,
    depth: 34,
  },
  {
    icon: GitBranch,
    position: "-right-2 bottom-[20%] sm:-right-6",
    tile: "border-border/70 bg-card text-brand-purple",
    rotate: -6,
    depth: 22,
  },
  {
    icon: Gamepad2,
    position: "left-[18%] -bottom-5 sm:-bottom-7",
    tile: "border-white/15 bg-brand-orange text-white",
    rotate: -4,
    depth: 16,
  },
  {
    icon: Trophy,
    position: "right-[16%] -top-5 sm:-top-7",
    tile: "border-white/15 bg-brand-yellow text-ink",
    rotate: 7,
    depth: 20,
  },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const icons = gsap.utils.toArray<HTMLElement>(".hero-float", section);
        const iconOuters = gsap.utils.toArray<HTMLElement>(
          ".hero-parallax",
          section,
        );
        const orbs = gsap.utils.toArray<HTMLElement>(".hero-orb", section);
        const stars = gsap.utils.toArray<HTMLElement>(".hero-star", section);
        const counters = gsap.utils.toArray<HTMLElement>(
          "[data-hero-count]",
          section,
        );

        // Entry timeline
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
        });

        tl.from(".hero-pill", {
          y: -18,
          opacity: 0,
          duration: 0.5,
        })
          .from(
            ".hero-word",
            {
              y: 30,
              opacity: 0,
              duration: 0.75,
              stagger: 0.07,
            },
            "-=0.25",
          )
          .from(
            ".hero-copy",
            {
              y: 20,
              opacity: 0,
              duration: 0.55,
            },
            "-=0.45",
          )
          .from(
            ".hero-cta",
            {
              y: 16,
              opacity: 0,
              duration: 0.45,
              stagger: 0.08,
            },
            "-=0.3",
          )
          .from(
            ".hero-note",
            {
              y: 8,
              opacity: 0,
              duration: 0.35,
            },
            "-=0.2",
          )
          .from(
            ".hero-editor",
            {
              y: 44,
              opacity: 0,
              scale: 0.94,
              duration: 0.85,
            },
            "-=0.55",
          )
          .from(
            ".code-line",
            {
              x: -14,
              opacity: 0,
              duration: 0.35,
              stagger: 0.08,
              ease: "power2.out",
            },
            "-=0.45",
          )
          .from(
            ".hero-star",
            {
              scale: 0,
              rotate: -70,
              opacity: 0,
              duration: 0.45,
              stagger: 0.1,
              ease: "back.out(2.4)",
            },
            "-=0.1",
          )
          .addLabel("stats")
          .from(
            ".hero-stat",
            {
              y: 20,
              opacity: 0,
              duration: 0.45,
              stagger: 0.08,
            },
            "stats",
          )
          .from(
            iconOuters,
            {
              scale: 0,
              opacity: 0,
              duration: 0.55,
              stagger: { each: 0.055, from: "random" },
              ease: "back.out(1.8)",
            },
            0.4,
          );

        // Count up the stats while they fade in
        counters.forEach((el) => {
          const end = Number(el.dataset.heroCount ?? 0);
          const suffix = el.dataset.heroSuffix ?? "";
          const state = { value: 0 };

          tl.to(
            state,
            {
              value: end,
              duration: 1.1,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = `${Math.round(state.value)}${suffix}`;
              },
              onComplete: () => {
                el.textContent = `${end}${suffix}`;
              },
            },
            "stats",
          );
        });

        // Ambient floating icons (inner tiles) after they pop in
        icons.forEach((icon, index) => {
          gsap.to(icon, {
            y: gsap.utils.random(-18, -10),
            duration: gsap.utils.random(3.2, 5.2),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: 1.5 + index * 0.08,
          });
        });

        // Drifting background orbs
        orbs.forEach((orb, index) => {
          gsap.to(orb, {
            x: index % 2 === 0 ? 28 : -24,
            y: index % 2 === 0 ? -18 : 22,
            scale: 1.12,
            duration: gsap.utils.random(7, 10),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: index * 0.6,
          });
        });

        // Slow rotating backdrop and orbit ring
        gsap.to(".hero-glow", {
          rotate: 360,
          duration: 18,
          repeat: -1,
          ease: "none",
        });

        const orbit = section.querySelector<HTMLElement>(".hero-orbit");
        if (orbit) {
          gsap.to(orbit, {
            rotate: 360,
            duration: 38,
            repeat: -1,
            ease: "none",
          });
        }

        // Scanning highlight inside the code editor
        const codeBody = section.querySelector<HTMLElement>(
          ".hero-code-body",
        );
        const scan = section.querySelector<HTMLElement>(".hero-scan");
        if (codeBody && scan) {
          gsap.fromTo(
            scan,
            { y: 0, opacity: 0 },
            {
              y: () => codeBody.offsetHeight,
              opacity: 0.85,
              duration: 3.2,
              repeat: -1,
              repeatDelay: 0.9,
              ease: "power1.inOut",
              delay: 2.1,
            },
          );
        }

        // Live status dot pulse
        const liveDot = section.querySelector<HTMLElement>(".hero-live-dot");
        if (liveDot) {
          gsap.to(liveDot, {
            scale: 1.9,
            opacity: 0.25,
            duration: 1.2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: 1.6,
          });
        }

        // Stars twinkle once the entry finishes
        gsap.to(stars, {
          scale: 1.12,
          duration: 0.9,
          repeat: -1,
          yoyo: true,
          stagger: 0.12,
          ease: "sine.inOut",
          delay: 3.2,
        });

        // Pointer parallax for icons + subtle editor tilt
        const editor = section.querySelector<HTMLElement>(".hero-editor");
        let rotateXTo: ((value: number) => void) | null = null;
        let rotateYTo: ((value: number) => void) | null = null;

        if (editor) {
          gsap.set(editor, { transformPerspective: 1200 });
          rotateXTo = gsap.quickTo(editor, "rotationX", {
            duration: 0.7,
            ease: "power3.out",
          });
          rotateYTo = gsap.quickTo(editor, "rotationY", {
            duration: 0.7,
            ease: "power3.out",
          });
        }

        const parallaxItems = iconOuters.map((el) => ({
          x: gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" }),
          depth: Number(el.dataset.depth ?? 18),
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

          if (rotateXTo && rotateYTo) {
            rotateXTo(-py * 6);
            rotateYTo(px * 8);
          }
        };

        const handlePointerLeave = () => {
          parallaxItems.forEach(({ x, y }) => {
            x(0);
            y(0);
          });
          if (rotateXTo && rotateYTo) {
            rotateXTo(0);
            rotateYTo(0);
          }
        };

        section.addEventListener("pointermove", handlePointerMove);
        section.addEventListener("pointerleave", handlePointerLeave);

        return () => {
          section.removeEventListener("pointermove", handlePointerMove);
          section.removeEventListener("pointerleave", handlePointerLeave);
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      {/* Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="hero-grid absolute inset-0 opacity-70" />
        <div className="hero-orb absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-lavender/60 blur-3xl" />
        <div className="hero-orb absolute -right-16 top-24 h-80 w-80 rounded-full bg-brand-purple/15 blur-3xl" />
        <div className="hero-orb absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-brand-yellow/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-12 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_1fr] lg:gap-10">
          {/* Left: copy */}
          <div className="relative z-10 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="hero-pill mb-6 inline-flex items-center gap-2 rounded-full border border-brand-purple/15 bg-card/80 px-4 py-1.5 text-sm font-semibold text-brand-purple shadow-soft backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-orange opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-orange" />
              </span>
              <Sparkles className="h-4 w-4 text-brand-orange" />
              Programming made fun for kids
            </div>

            <h1
              aria-label="Learn to code by playing"
              className="flex max-w-3xl flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-4xl font-extrabold tracking-tight text-ink sm:text-6xl lg:justify-start lg:text-[4.1rem] lg:leading-[1.05]"
            >
              {["Learn", "to", "code", "by"].map((word) => (
                <span key={word} className="hero-word inline-block">
                  {word}
                </span>
              ))}
              <span className="hero-word text-gradient-brand animate-rainbow inline-block motion-reduce:animate-none">
                playing
              </span>
            </h1>

            <p className="hero-copy mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-soft lg:mx-0">
              Play games, solve puzzles and join contests while building real
              programming skills, one fun level at a time.
            </p>

            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row lg:justify-start">
              <div className="hero-cta w-full sm:w-auto">
                <Link
                  href="/games"
                  className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-brand px-7 py-3.5 font-semibold text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-16px_rgba(118,80,232,0.7)] active:translate-y-0 sm:w-auto"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <span className="relative">Start playing</span>
                  <ArrowRight className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
              <div className="hero-cta w-full sm:w-auto">
                <Link
                  href="/problems"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card/85 px-7 py-3.5 font-semibold text-ink shadow-soft backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-purple/40 hover:bg-card sm:w-auto"
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-brand-purple/10 text-brand-purple transition-transform duration-300 group-hover:scale-110">
                    <Play className="h-3.5 w-3.5 fill-current" />
                  </span>
                  Try a problem
                </Link>
              </div>
            </div>

            <p className="hero-note mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm text-ink-soft lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-brand-purple" />
                No setup needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-brand-purple" />
                Works in your browser
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-brand-purple" />
                Free to start
              </span>
            </p>
          </div>

          {/* Right: animated code editor */}
          <div className="hero-visual relative mx-auto w-full max-w-[32rem] lg:max-w-none">
            <div
              aria-hidden="true"
              className="hero-glow hero-glow-bg pointer-events-none absolute -inset-10 rounded-[3rem] opacity-70 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2"
            >
              <div className="hero-orbit h-full w-full rounded-full border border-dashed border-brand-purple/25" />
              <div className="absolute inset-6 rounded-full border border-brand-purple/10" />
            </div>

            {/* Floating icon field */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20"
            >
              {floatingIcons.map(
                ({ icon: Icon, position, tile, rotate, depth }) => (
                  <div
                    key={tile + position}
                    className={`hero-parallax absolute ${position}`}
                    data-depth={depth}
                  >
                    <span
                      className={`hero-float flex size-11 items-center justify-center rounded-2xl border shadow-soft backdrop-blur-md sm:size-14 ${tile}`}
                      style={{ rotate: `${rotate}deg` }}
                    >
                      <Icon className="size-5 sm:size-7" />
                    </span>
                  </div>
                ),
              )}
            </div>

            <div className="hero-editor relative z-10 overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#140d24] p-2 shadow-[0_35px_90px_-30px_rgba(118,80,232,0.55)]">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-purple/30 blur-3xl" />
              <div className="relative overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#120b20]/90">
                <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-3.5 sm:px-5">
                  <span className="h-3 w-3 rounded-full bg-brand-orange" />
                  <span className="h-3 w-3 rounded-full bg-brand-yellow" />
                  <span className="h-3 w-3 rounded-full bg-brand-purple" />
                  <span className="ml-2 rounded-md bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-white/70">
                    level-1.js
                  </span>
                  <span className="ml-auto flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    <span className="hero-live-dot size-1.5 rounded-full bg-emerald-400" />
                    Running
                  </span>
                </div>

                <div className="hero-code-body relative overflow-hidden px-4 py-5 font-mono text-[13px] leading-7 text-white/80 sm:px-5 sm:text-sm sm:leading-8">
                  <div className="hero-scan pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-lavender to-transparent" />

                  <div className="code-line flex gap-4">
                    <span className="w-4 shrink-0 select-none text-right text-white/25">
                      1
                    </span>
                    <span className="text-white/35">
                      {"// Help the robot reach the star"}
                    </span>
                  </div>
                  <div className="code-line flex gap-4">
                    <span className="w-4 shrink-0 select-none text-right text-white/25">
                      2
                    </span>
                    <span>
                      <span className="text-sky-300">robot</span>
                      <span className="text-white/40">.</span>
                      <span className="text-violet-300">moveRight</span>
                      <span className="text-white/50">(</span>
                      <span className="text-orange-300">3</span>
                      <span className="text-white/50">);</span>
                    </span>
                  </div>
                  <div className="code-line flex gap-4">
                    <span className="w-4 shrink-0 select-none text-right text-white/25">
                      3
                    </span>
                    <span>
                      <span className="text-sky-300">robot</span>
                      <span className="text-white/40">.</span>
                      <span className="text-violet-300">jump</span>
                      <span className="text-white/50">();</span>
                    </span>
                  </div>
                  <div className="code-line flex gap-4">
                    <span className="w-4 shrink-0 select-none text-right text-white/25">
                      4
                    </span>
                    <span>
                      <span className="text-sky-300">robot</span>
                      <span className="text-white/40">.</span>
                      <span className="text-violet-300">collectStar</span>
                      <span className="text-white/50">();</span>
                      <span className="ml-1 inline-block h-4 w-1.5 translate-y-0.5 bg-[#c9b3ff]" />
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-white/[0.03] px-4 py-4 sm:px-5">
                  <span className="flex items-center gap-2 text-sm font-semibold text-white/85">
                    <span className="flex size-6 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                      <Check className="size-3.5" />
                    </span>
                    Level complete!
                  </span>
                  <span className="flex gap-1 text-brand-yellow">
                    {[0, 1, 2].map((star) => (
                      <Star
                        key={star}
                        className="hero-star size-4 fill-current sm:size-5"
                      />
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="relative z-10 mx-auto mt-16 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="hero-stat group relative overflow-hidden rounded-2xl border border-border/70 bg-card/75 px-5 py-5 text-center shadow-soft backdrop-blur-xl transition-colors duration-300 hover:border-brand-purple/35 sm:text-left"
            >
              <div className="pointer-events-none absolute -right-6 -top-6 size-16 rounded-full bg-brand-purple/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
              <div
                className={`hero-count text-3xl font-extrabold tracking-tight ${stat.color}`}
                data-hero-count={stat.value}
                data-hero-suffix={stat.suffix}
              >
                {stat.value}
                {stat.suffix}
              </div>
              <div className="mt-1 text-sm text-ink-soft">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
