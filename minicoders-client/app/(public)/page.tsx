import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BarChart3,
  Binary,
  Braces,
  Check,
  CodeXml,
  Cpu,
  Dice5,
  Gamepad2,
  Ghost,
  GitBranch,
  Heart,
  Joystick,
  Lightbulb,
  Medal,
  Play,
  Puzzle,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Swords,
  Terminal,
  Trophy,
  UserPlus,
} from "lucide-react";

const BRAND = "MiniCoders";

export const metadata: Metadata = {
  title: `${BRAND} – Learn Programming by Playing`,
  description:
    "A fun place where kids learn programming by playing games, solving problems and joining contests.",
};


const stats = [
  { value: "50+", label: "Game levels", color: "text-brand-purple" },
  { value: "200+", label: "Practice problems", color: "text-brand-orange" },
  { value: "100%", label: "Beginner friendly", color: "text-brand-yellow" },
];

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

const heroIcons: {
  icon: LucideIcon;
  wrap: string;
  delay: string;
  duration: string;
}[] = [
  {
    icon: CodeXml,
    wrap: "left-[2%] top-[22%] -rotate-6 bg-brand-purple text-white",
    delay: "-1s",
    duration: "8s",
  },
  {
    icon: Terminal,
    wrap: "left-[7%] top-[52%] rotate-3 bg-brand-yellow text-ink",
    delay: "-3.5s",
    duration: "9.5s",
  },
  {
    icon: Binary,
    wrap: "left-[3%] bottom-[14%] -rotate-12 bg-brand-lavender text-brand-purple",
    delay: "-2s",
    duration: "7.5s",
  },
  {
    icon: Braces,
    wrap: "right-[3%] top-[20%] rotate-6 border-brand-orange/30 bg-card text-brand-orange",
    delay: "-4s",
    duration: "9s",
  },
  {
    icon: Cpu,
    wrap: "right-[9%] top-[46%] rotate-12 bg-brand-orange text-white",
    delay: "-5.5s",
    duration: "10s",
  },
  {
    icon: GitBranch,
    wrap: "right-[4%] bottom-[18%] -rotate-3 bg-card text-brand-purple",
    delay: "-2.5s",
    duration: "8.5s",
  },
  {
    icon: Gamepad2,
    wrap: "left-[11%] top-[6%] -rotate-6 bg-brand-orange text-white",
    delay: "-1.5s",
    duration: "8s",
  },
  {
    icon: Joystick,
    wrap: "right-[11%] top-[5%] rotate-6 bg-brand-purple text-white",
    delay: "-4.5s",
    duration: "9.5s",
  },
  {
    icon: Trophy,
    wrap: "left-[13%] bottom-[4%] rotate-3 bg-brand-yellow text-ink",
    delay: "-3s",
    duration: "8.5s",
  },
  {
    icon: Ghost,
    wrap: "right-[13%] bottom-[5%] -rotate-12 bg-brand-lavender text-brand-purple",
    delay: "-5.5s",
    duration: "10s",
  },
  {
    icon: Swords,
    wrap: "left-[1%] top-[38%] -rotate-6 bg-card text-brand-orange",
    delay: "-2s",
    duration: "9s",
  },
  {
    icon: Dice5,
    wrap: "right-[2%] top-[38%] rotate-12 bg-brand-orange text-white",
    delay: "-6s",
    duration: "7.5s",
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
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-lavender/60 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 top-24 h-72 w-72 rounded-full bg-brand-purple/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-brand-yellow/10 blur-3xl" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mx-auto hidden max-w-6xl lg:block"
        >
          {heroIcons.map(({ icon: Icon, wrap, delay, duration }) => (
            <span
              key={wrap}
              className={`animate-float absolute flex size-14 items-center justify-center rounded-2xl border border-border/60 shadow-soft backdrop-blur-sm ${wrap}`}
              style={{ animationDelay: delay, animationDuration: duration }}
            >
              <Icon className="size-7" />
            </span>
          ))}
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 text-center sm:pt-24">
          <div className="mb-6 inline-flex items-center gap-2 rounded-lg border border-brand-purple/15 bg-card px-4 py-1.5 text-sm font-semibold text-brand-purple shadow-soft">
            <Sparkles className="h-4 w-4 text-brand-orange" />
            Programming made fun for kids
          </div>

          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">
            Learn to code by{" "}
            <span className="text-gradient-brand">playing</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg text-ink-soft">
            Play games, solve puzzles and join contests while building real
            programming skills, one fun level at a time.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/games"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-brand px-7 py-3 font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
            >
              Start playing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/problems"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-7 py-3 font-semibold text-ink shadow-soft transition hover:-translate-y-0.5 hover:border-brand-purple/40"
            >
              <Play className="h-4 w-4 text-brand-purple" />
              Try a problem
            </Link>
          </div>

          {/* code preview */}
          <div className="mx-auto mt-14 max-w-xl overflow-hidden rounded-2xl border border-border bg-card text-left shadow-soft">
            <div className="flex items-center gap-1.5 border-b border-border bg-muted/40 px-5 py-3.5">
              <span className="h-3 w-3 rounded-full bg-brand-orange" />
              <span className="h-3 w-3 rounded-full bg-brand-yellow" />
              <span className="h-3 w-3 rounded-full bg-brand-purple" />
              <span className="ml-3 text-xs text-ink-soft">level-1.js</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-sm leading-relaxed">
              <code>
                <span className="text-ink-soft/70">{"// Help the robot reach the star"}</span>
                {"\n"}
                <span className="text-ink">robot</span>
                <span className="text-ink-soft">.</span>
                <span className="text-brand-purple">moveRight</span>
                <span className="text-ink-soft">(3);</span>
                {"\n"}
                <span className="text-ink">robot</span>
                <span className="text-ink-soft">.</span>
                <span className="text-brand-purple">jump</span>
                <span className="text-ink-soft">();</span>
                {"\n"}
                <span className="text-ink">robot</span>
                <span className="text-ink-soft">.</span>
                <span className="text-brand-purple">collectStar</span>
                <span className="text-ink-soft">();</span>
              </code>
            </pre>
            <div className="flex items-center justify-between border-t border-border px-5 py-3.5 text-sm">
              <span className="flex items-center gap-2 text-ink-soft">
                <Check className="h-4 w-4 text-brand-purple" />
                Level complete!
              </span>
              <span className="flex gap-0.5 text-brand-yellow">
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
                <Star className="h-4 w-4 fill-current" />
              </span>
            </div>
          </div>

          {/* stats */}
          <div className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-6">
            {stats.map((s) => (
              <div key={s.label}>
                <div className={`text-3xl font-extrabold ${s.color}`}>{s.value}</div>
                <div className="mt-1 text-sm text-ink-soft">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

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
