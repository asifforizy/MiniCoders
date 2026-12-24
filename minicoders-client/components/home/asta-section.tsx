import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Bot, Lightbulb, MessageSquare, Sparkles } from "lucide-react";

import { Reveal } from "./reveal";

const MODES = ["Chat", "Hint", "Explain", "Practice"] as const;

export function AstaSection() {
  return (
    <section
      id="asta"
      className="relative overflow-hidden border-t-2 border-border bg-background py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-banner-foreground/10 bg-banner-cool px-5 pb-5 pt-10 text-banner-foreground shadow-[8px_8px_0_0_var(--brand-purple)] sm:px-10 sm:pb-10 sm:pt-14">
          {/* Subtle grid, not a blob */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(to right, var(--banner-foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--banner-foreground) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />

          <div className="relative grid items-start gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12">
            <div>
              <span className="inline-flex items-center gap-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-foreground/70">
                <span className="text-banner-accent">05</span>
                <span aria-hidden="true" className="h-px w-6 bg-brand-lavender/40" />
                Meet ASTA
              </span>

              <h2 className="mt-5 font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-5xl">
                Stuck on a bug?
                <span className="block text-banner-accent">
                  Ask ASTA.
                </span>
              </h2>

              <p className="mt-5 max-w-md text-base leading-7 text-banner-foreground/70">
                ASTA is the MiniCoders AI coding tutor. It helps with Python,
                JavaScript, lessons and practice problems — explaining ideas
                step by step instead of just handing over the answer.
              </p>

              <div className="mt-7 flex flex-wrap gap-2">
                {MODES.map((mode) => (
                  <span
                    key={mode}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-banner-foreground/15 bg-banner-foreground/[0.06] px-3 py-1.5 text-xs font-bold text-banner-foreground/85"
                  >
                    {mode === "Hint" && <Lightbulb className="size-3.5 text-banner-accent" />}
                    {mode === "Chat" && <MessageSquare className="size-3.5 text-banner-foreground/70" />}
                    {mode === "Explain" && <Sparkles className="size-3.5 text-brand-orange" />}
                    {mode === "Practice" && <Bot className="size-3.5 text-banner-accent" />}
                    {mode}
                  </span>
                ))}
              </div>

              <Link
                href="/asta"
                className="group mt-8 inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-brand-yellow px-6 py-3 text-sm font-extrabold text-on-accent shadow-[4px_4px_0_0_var(--brand-orange)] transition-all duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--brand-orange)]"
              >
                Try ASTA
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Conversation preview */}
            <Reveal delay={80}>
              <div className="overflow-hidden rounded-2xl border-2 border-ink bg-card text-foreground shadow-[6px_6px_0_0_var(--brand-yellow)]">
                <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-card px-4 py-3">
                  <span className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-full border-2 border-ink bg-brand-purple text-brand-foreground">
                      <Bot className="size-4.5" />
                    </span>
                    <span>
                      <span className="block text-sm font-extrabold leading-tight text-foreground">
                        ASTA
                      </span>
                      <span className="block text-[11px] font-semibold text-muted-foreground">
                        AI coding tutor
                      </span>
                    </span>
                  </span>
                  <span className="rounded-md border-2 border-ink bg-brand-lavender px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
                    Explain
                  </span>
                </div>

                <div className="space-y-3 bg-background px-4 py-5">
                  <ChatBubble side="right">
                    My loop prints the same line forever. Why?
                  </ChatBubble>

                  <ChatBubble side="left">
                    Look inside your <code className="rounded bg-brand-lavender/60 px-1 py-0.5 font-mono text-[12px] text-brand-purple-text">while</code>{" "}
                    loop. If the condition never changes, the loop never stops.
                    Update the variable on each pass — for example{" "}
                    <code className="rounded bg-brand-lavender/60 px-1 py-0.5 font-mono text-[12px] text-brand-purple-text">
                      count += 1
                    </code>
                    .
                  </ChatBubble>

                  <ChatBubble side="right">
                    Oh! I forgot{" "}
                    <code className="rounded bg-code-foreground/15 px-1 py-0.5 font-mono text-[12px]">
                      count += 1
                    </code>
                    .
                  </ChatBubble>

                  <ChatBubble side="left">
                    That&apos;s it. Now the loop counts up and stops at 5. Run it
                    again and check the output.
                  </ChatBubble>
                </div>

                <div className="flex items-center justify-between gap-3 border-t-2 border-ink px-4 py-3">
                  <span className="text-xs font-medium text-muted-foreground">
                    Ask about any lesson or problem…
                  </span>
                  <span className="inline-flex size-8 items-center justify-center rounded-lg border-2 border-ink bg-brand-purple text-brand-foreground">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChatBubble({
  side,
  children,
}: {
  side: "left" | "right";
  children: ReactNode;
}) {
  return (
    <div className={`flex ${side === "right" ? "justify-end" : "justify-start"}`}>
      <p
        className={`max-w-[85%] rounded-2xl border-2 border-ink px-3.5 py-2.5 text-sm leading-6 ${
          side === "right"
            ? "rounded-br-md bg-brand-purple text-brand-foreground"
            : "rounded-bl-md bg-card text-foreground"
        }`}
      >
        {children}
      </p>
    </div>
  );
}
