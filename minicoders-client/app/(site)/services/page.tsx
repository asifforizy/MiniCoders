import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Code2,
  Gamepad2,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "Services | MiniCoders",
  description:
    "Everything MiniCoders provides to make learning programming easier, more interactive and more fun.",
};

const services: {
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  cta: string;
  surface: string;
  iconWrap: string;
}[] = [
  {
    icon: Gamepad2,
    title: "Learn by playing games",
    description:
      "Play fun coding games and build small projects that turn what you learn into real skills.",
    href: "/games",
    cta: "Enter the game world",
    surface: "bg-brand-yellow/10 border-brand-yellow/40",
    iconWrap: "bg-brand-yellow text-on-accent",
  },
  {
    icon: Bot,
    title: "AI coding assistant",
    description:
      "Get helpful explanations, hints, and guidance when you get stuck while coding.",
    href: "/asta",
    cta: "Meet ASTA",
    surface: "bg-card border-border",
    iconWrap: "bg-brand-purple text-brand-foreground",
  },
  {
    icon: GraduationCap,
    title: "Coding lessons",
    description:
      "Learn programming concepts through simple, interactive, and beginner-friendly lessons.",
    href: "/learn",
    cta: "Browse courses",
    surface: "bg-brand-lavender/40 border-brand-purple/25",
    iconWrap: "bg-brand-purple text-brand-foreground",
  },
  {
    icon: Code2,
    title: "Coding challenges",
    description:
      "Practice programming by solving fun challenges designed to improve your problem-solving skills.",
    href: "/problems",
    cta: "Open the challenge board",
    surface: "bg-brand-orange/10 border-brand-orange/30",
    iconWrap: "bg-brand-orange text-on-accent",
  },
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <section className="relative overflow-hidden bg-banner text-banner-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--banner-foreground) 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-16">
          <span className="inline-flex items-center gap-2 rounded-lg border border-banner-foreground/20 bg-banner-foreground/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-banner-accent">
            <Sparkles className="size-3.5" />
            What we offer
          </span>

          <h1 className="mt-5 max-w-2xl font-heading text-4xl font-extrabold leading-[1.03] tracking-[-0.035em] sm:text-6xl">
            Everything you need to
            <br />
            <span className="text-banner-accent">learn to code.</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-banner-foreground/80 sm:text-base">
            Four connected ways to learn: guided lessons, real coding
            challenges, playful games, and an AI tutor that helps when you get
            stuck.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <section aria-labelledby="services-heading">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
            01 — The toolkit
          </p>
          <h2
            id="services-heading"
            className="mt-2 max-w-xl font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            One platform, four ways to grow
          </h2>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <article
                  key={service.title}
                  className={`flex flex-col rounded-[1.75rem] border-2 p-6 sm:p-7 ${service.surface}`}
                >
                  <span
                    className={`flex size-12 items-center justify-center rounded-2xl ${service.iconWrap}`}
                  >
                    <Icon className="size-6" />
                  </span>

                  <h3 className="mt-5 font-heading text-xl font-extrabold tracking-tight text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {service.description}
                  </p>

                  <Link
                    href={service.href}
                    className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl border-2 border-border bg-card px-4 py-2 text-sm font-bold text-foreground transition hover:bg-muted"
                  >
                    {service.cta}
                    <ArrowRight className="size-4" />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
