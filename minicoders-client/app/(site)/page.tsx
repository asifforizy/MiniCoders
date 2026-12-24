import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BarChart3,
  Gamepad2,
  Heart,
  Lightbulb,
  Medal,
  Puzzle,
  Rocket,
  ShieldCheck,
  Trophy,
  UserPlus,
} from "lucide-react";

import { HeroSection } from "@/components/home/hero-section";

const BRAND = "MiniCoders";

export const metadata: Metadata = {
  title: `${BRAND} – Learn Programming by Playing`,
  description:
    "A fun place where kids learn programming by playing games, solving problems and joining contests.",
};


const ways: {
  icon: LucideIcon;
  title: string;
  text: string;
  href: string;
  soon?: boolean;
  card: string;
  iconWrap: string;
}[] = [
  {
    icon: Gamepad2,
    title: "Play Games",
    text: "Guide characters, beat levels and unlock new worlds by writing your own code.",
    href: "/games",
    card: "bg-brand-orange/10 hover:border-brand-orange/40",
    iconWrap: "bg-brand-orange text-white",
  },
  {
    icon: Puzzle,
    title: "Solve Problems",
    text: "Bite-sized puzzles that grow from easy warm-ups to brain-bending challenges.",
    href: "/problems",
    card: "bg-brand-yellow/10 hover:border-brand-yellow/50",
    iconWrap: "bg-brand-yellow text-ink",
  },
  {
    icon: Trophy,
    title: "Join Contests",
    text: "Race against friends, climb the leaderboard and win badges for your skills.",
    href: "/contest",
    soon: true,
    card: "bg-brand-lavender/45 hover:border-brand-purple/40",
    iconWrap: "bg-brand-purple text-white",
  },
];

const steps: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: UserPlus,
    title: "Pick your adventure",
    text: "Create a free account and choose a game or a puzzle to start with.",
  },
  {
    icon: Rocket,
    title: "Code to win",
    text: "Write simple code to solve the challenge and see the result right away.",
  },
  {
    icon: Medal,
    title: "Earn rewards",
    text: "Collect stars and badges, level up and unlock harder challenges.",
  },
];

const benefits: {
  icon: LucideIcon;
  title: string;
  text: string;
  card: string;
  iconWrap: string;
}[] = [
  {
    icon: Heart,
    title: "Fun comes first",
    text: "Learning feels like playing, so kids stay curious and keep coming back.",
    card: "bg-brand-lavender/40",
    iconWrap: "bg-brand-purple text-white",
  },
  {
    icon: Lightbulb,
    title: "Real thinking skills",
    text: "Kids practice logic, patience and creative problem solving, not just syntax.",
    card: "bg-brand-yellow/12",
    iconWrap: "bg-brand-yellow text-ink",
  },
  {
    icon: BarChart3,
    title: "Learn at your own pace",
    text: "Every child can start from the basics and move forward when they are ready.",
    card: "bg-brand-orange/10",
    iconWrap: "bg-brand-orange text-white",
  },
  {
    icon: ShieldCheck,
    title: "Safe and friendly",
    text: "A positive space built for young learners to explore and grow.",
    card: "bg-card",
    iconWrap: "bg-brand-purple-soft text-white",
  },
];

export default function HomePage() {
  return (
    <main>
      {/* 1. HERO */}
      <HeroSection />

      {/* 2. THREE WAYS TO LEARN */}
      <section id="learn" className="bg-card/60 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow="Ways to learn"
            title="Three fun ways to grow your skills"
            text="Mix and match. Every path teaches real programming."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {ways.map(({ icon: Icon, title, text, href, soon, card, iconWrap }) => (
              <Link
                key={title}
                href={href}
                className={`group rounded-2xl border border-transparent p-7 transition hover:-translate-y-1 hover:shadow-soft ${card}`}
              >
                <div className="mb-5 flex items-center justify-between">
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-soft ${iconWrap}`}
                  >
                    <Icon className="h-7 w-7" />
                  </span>
                  {soon && (
                    <span className="rounded-lg bg-card px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-orange">
                      Soon
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-purple">
                  {soon ? "Learn more" : "Explore"}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow="How it works"
            title="Start your coding adventure in 3 steps"
            text="No setup and nothing to install. Just open the page and play."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                className="relative rounded-2xl border border-border bg-card p-7 text-center shadow-soft"
              >
                <span className="absolute -top-3.5 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-white shadow-glow">
                  {i + 1}
                </span>
                <span className="mx-auto mb-4 mt-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-lavender/50 text-brand-purple">
                  <Icon className="h-7 w-7" />
                </span>
                <h3 className="font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY KIDS AND PARENTS LOVE IT */}
      <section id="why" className="bg-card/60 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow="Why us"
            title="Built for young learners"
            text="Kids have fun, parents see real progress."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, text, card, iconWrap }) => (
              <div
                key={title}
                className={`rounded-2xl border border-transparent p-7 transition hover:-translate-y-1 hover:shadow-soft ${card}`}
              >
                <span
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${iconWrap}`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA */}
      <section className="px-4 py-20">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl bg-gradient-brand px-6 py-16 text-center shadow-glow">
          <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 right-0 h-56 w-56 rounded-full bg-brand-orange/40 blur-3xl" />
          <div className="pointer-events-none absolute right-16 top-8 h-16 w-16 rounded-full bg-brand-yellow/60 blur-xl" />
          <h2 className="relative text-3xl font-bold text-white sm:text-4xl">
            Ready to start your first level?
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-white/85">
            Join for free and write your first line of code in minutes.
          </p>
          <Link
            href="/register"
            className="relative mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-7 py-3 font-semibold text-brand-purple shadow-soft transition hover:-translate-y-0.5"
          >
            Create free account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-block rounded-lg bg-brand-lavender/50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-purple">
        {eyebrow}
      </span>
      <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>
      <p className="mt-4 text-ink-soft">{text}</p>
    </div>
  );
}
