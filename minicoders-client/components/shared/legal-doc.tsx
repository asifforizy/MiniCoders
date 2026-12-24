import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft } from "lucide-react";

export type LegalSection = {
  title: string;
  body: string[];
};

export function LegalDoc({
  icon: Icon,
  label,
  title,
  highlight,
  description,
  updated,
  sections,
  footer,
}: {
  icon: LucideIcon;
  label: string;
  title: string;
  highlight: string;
  description: string;
  updated: string;
  sections: LegalSection[];
  footer?: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <header className="mt-6 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-lg bg-brand-lavender/50 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
            <Icon className="size-3.5" />
            {label}
          </span>

          <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-foreground sm:text-5xl">
            {title} <span className="text-gradient-brand">{highlight}</span>
          </h1>

          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
            {description}
          </p>

          <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Last updated: {updated}
          </p>
        </header>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* Table of contents */}
          <nav
            aria-label="On this page"
            className="hidden rounded-[1.5rem] border-2 border-border bg-card p-4 lg:sticky lg:top-24 lg:block"
          >
            <p className="px-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              On this page
            </p>
            <ol className="mt-2 space-y-0.5">
              {sections.map((section, index) => (
                <li key={section.title}>
                  <a
                    href={`#section-${index + 1}`}
                    className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <span className="font-mono text-[11px] font-bold text-brand-purple-text">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Sections */}
          <div className="space-y-5">
            {sections.map((section, index) => (
              <article
                key={section.title}
                id={`section-${index + 1}`}
                className="scroll-mt-24 rounded-[1.75rem] border-2 border-border bg-card p-5 sm:p-7"
              >
                <h2 className="flex items-baseline gap-3 font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                  <span className="font-mono text-sm font-bold text-brand-purple-text">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </h2>

                <ul className="mt-4 space-y-3">
                  {section.body.map((line) => (
                    <li
                      key={line}
                      className="flex gap-3 text-sm leading-7 text-foreground/80"
                    >
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-purple" />
                      {line}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {footer ? (
          <div className="mt-6 rounded-[1.75rem] border-2 border-border bg-brand-lavender/40 p-6 text-sm leading-6 text-foreground sm:p-8">
            {footer}
          </div>
        ) : null}
      </div>
    </main>
  );
}
