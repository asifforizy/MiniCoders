import type { ReactNode } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";

import Logo from "@/assets/logo";

const highlights = [
  "Step-by-step lessons in Python, JavaScript, C and Java",
  "Real coding challenges with instant judge feedback",
  "Coding games and an AI tutor when you get stuck",
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-[calc(100dvh-5rem)] bg-background text-foreground lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-banner p-10 text-banner-foreground lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--banner-foreground) 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />

        <Link
          href="/"
          className="relative flex w-fit items-center gap-2.5 text-2xl font-bold"
        >
          <Logo className="h-8 w-auto text-banner-accent" />
          <span className="font-heading text-banner-foreground">MiniCoders</span>
        </Link>

        <div className="relative my-10">
          <span className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
            <Sparkles className="size-3.5" />
            Coding academy for kids
          </span>

          <h1 className="mt-5 max-w-md font-heading text-4xl font-extrabold leading-[1.05] tracking-[-0.035em] xl:text-5xl">
            Learn to code.
            <br />
            <span className="text-banner-accent">Build things.</span>
            <br />
            Have fun.
          </h1>

          <ul className="mt-7 space-y-3">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-6 text-banner-foreground/80"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-yellow/20 text-banner-accent">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative max-w-md overflow-hidden rounded-2xl border-2 border-code-foreground/20 bg-code-surface shadow-[8px_8px_0_0_var(--brand-purple)]">
          <div className="flex items-center justify-between border-b border-code-foreground/10 bg-code-foreground/[0.03] px-4 py-2.5">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-brand-orange" />
              <span className="size-2 rounded-full bg-brand-yellow" />
              <span className="size-2 rounded-full bg-success" />
            </span>
            <span className="font-mono text-[10px] font-semibold text-code-foreground/55">
              hello.py
            </span>
          </div>
          <pre className="overflow-x-auto px-4 py-4 font-mono text-xs leading-6 text-code-foreground">
            <code>
              <span className="text-brand-purple-text">for</span> day{" "}
              <span className="text-brand-purple-text">in</span> range(
              <span className="text-brand-yellow">1</span>,{" "}
              <span className="text-brand-yellow">365</span>):
              {"\n"}
              {"    "}print(
              <span className="text-brand-orange">
                &quot;I can code!&quot;
              </span>
              )
            </code>
          </pre>
        </div>
      </aside>

      {/* Form column */}
      <section className="flex min-h-[calc(100dvh-5rem)] flex-col px-4 py-8 sm:px-8 lg:min-h-0 lg:justify-center lg:py-12">
        <Link
          href="/"
          className="mb-8 flex w-fit items-center gap-2 text-xl font-bold lg:hidden"
        >
          <Logo className="h-7 w-auto text-brand-purple-text" />
          <span className="text-gradient-brand">MiniCoders</span>
        </Link>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center lg:flex-none">
          {children}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          By continuing you agree to our{" "}
          <Link href="/terms" className="font-semibold hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-semibold hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
