import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Reveal } from "./reveal";

export function FinalCta() {
  return (
    <section className="border-t-2 border-border bg-card/50 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-brand-purple text-brand-foreground shadow-[6px_6px_0_0_var(--ink)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, var(--brand-lavender) 0 1px, transparent 1px 56px)",
            }}
          />

          <div className="relative grid gap-10 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12 lg:px-14 lg:py-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-lg border-2 border-on-accent bg-brand-yellow px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-on-accent">
                <Sparkles className="size-3.5" />
                Start today
              </span>

              <h2 className="mt-5 max-w-xl font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl">
                Your first program
                <span className="block text-brand-foreground">
                  is one line away.
                </span>
              </h2>

              <p className="mt-5 max-w-md text-base leading-7 text-brand-foreground/80">
                Create a free account, pick a game or a lesson, and run your
                very first line of code in the browser. No setup required.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/register"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-brand-yellow px-6 py-3.5 text-[15px] font-extrabold text-on-accent shadow-[4px_4px_0_0_var(--ink)] transition-all duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--ink)]"
                >
                  Create free account
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/learn"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-brand-foreground/30 px-6 py-3.5 text-[15px] font-bold text-brand-foreground transition-colors duration-200 hover:border-brand-foreground hover:bg-brand-foreground/10"
                >
                  Browse lessons
                </Link>
              </div>
            </div>

            <Reveal delay={100}>
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 -rotate-1 rounded-2xl border-2 border-brand-foreground/20"
                />
                <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-code-surface shadow-[7px_7px_0_0_var(--ink)]">
                  <div className="flex items-center justify-between border-b border-brand-foreground/10 px-4 py-2.5">
                    <span className="font-mono text-[11px] font-semibold tracking-wide text-code-foreground/45">
                      hello.py
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-ink bg-brand-yellow px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-on-accent">
                      Run
                    </span>
                  </div>

                  <pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-7 text-code-foreground/85 sm:text-[13px]">
                    <code>
                      <span className="text-brand-yellow">print</span>
                      <span className="text-code-foreground/60">(</span>
                      <span className="text-code-foreground">
                        &quot;Hello, MiniCoder!&quot;
                      </span>
                      <span className="text-code-foreground/60">)</span>
                    </code>
                  </pre>

                  <div className="border-t-2 border-code-foreground/10 bg-code-foreground/[0.04] px-4 py-3 font-mono text-[12px] text-code-foreground sm:text-[13px]">
                    <span className="text-code-foreground/35">output </span>
                    Hello, MiniCoder!
                  </div>

                  <div className="flex items-center justify-between border-t border-code-foreground/10 px-4 py-3 text-[11px] font-semibold text-code-foreground/45">
                    <span>Same editor you will use on every challenge</span>
                    <span className="hidden text-brand-yellow sm:inline">1 line, 1 win</span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
