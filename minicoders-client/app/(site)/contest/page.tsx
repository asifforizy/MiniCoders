import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BarChart3, TrendingUp, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "Contests – Coming Soon",
};

const teasers: {
  icon: LucideIcon;
  title: string;
  text: string;
  color: string;
  wrap: string;
}[] = [
  {
    icon: Zap,
    title: "Live Contests",
    text: "Compete in real time",
    color: "text-accent-text",
    wrap: "bg-brand-orange/10",
  },
  {
    icon: BarChart3,
    title: "Leaderboards",
    text: "Climb the global ranks",
    color: "text-brand-purple-text",
    wrap: "bg-brand-lavender/40",
  },
  {
    icon: TrendingUp,
    title: "Ratings",
    text: "Track your growth",
    color: "text-brand-yellow",
    wrap: "bg-brand-yellow/10",
  },
];

export default function ContestsPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4 text-foreground">
      {/* soft decorative blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-lavender/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-brand-purple/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-2xl text-center">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
          <span className="text-gradient-brand">Contests</span>
          <br />
          <span className="text-foreground/70">are coming soon</span>
        </h1>

        <p className="mx-auto mt-5 max-w-md text-muted-foreground">
          We&apos;re building something big. The contest feature will be
          implemented later. Until then, sharpen your skills with practice
          problems.
        </p>

        {/* terminal card */}
        <div className="mx-auto mt-10 max-w-md overflow-hidden rounded-2xl border border-border bg-card text-left shadow-soft">
          <div className="flex items-center gap-1.5 border-b border-border bg-muted/40 px-5 py-3.5">
            <span className="h-3 w-3 rounded-full bg-brand-orange" />
            <span className="h-3 w-3 rounded-full bg-brand-yellow" />
            <span className="h-3 w-3 rounded-full bg-brand-purple" />
            <span className="ml-3 text-xs text-muted-foreground">contest.ts</span>
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-sm leading-relaxed">
            <code>
              <span className="text-brand-purple-text">function</span>{" "}
              <span className="text-foreground">startContest</span>
              <span className="text-muted-foreground">() {"{"}</span>
              {"\n"}
              {"  "}
              <span className="text-muted-foreground/70">{"// TODO: implement later"}</span>
              {"\n"}
              {"  "}
              <span className="text-brand-purple-text">throw new</span>{" "}
              <span className="text-foreground">Error</span>
              <span className="text-muted-foreground">(</span>
              <span className="text-brand-orange">&quot;Coming soon&quot;</span>
              <span className="text-muted-foreground">);</span>
              {"\n"}
              <span className="text-muted-foreground">{"}"}</span>
              <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-brand-purple" />
            </code>
          </pre>
        </div>

        {/* teasers */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {teasers.map(({ icon: Icon, title, text, color, wrap }) => (
            <div
              key={title}
              className={`rounded-xl p-5 transition hover:-translate-y-1 hover:shadow-soft ${wrap}`}
            >
              <Icon className={`mx-auto h-6 w-6 ${color}`} />
              <div className="mt-3 font-bold text-foreground">{title}</div>
              <div className="text-sm text-muted-foreground">{text}</div>
            </div>
          ))}
        </div>

        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-2 rounded-lg bg-gradient-brand px-7 py-3 font-semibold text-brand-foreground shadow-glow transition hover:-translate-y-0.5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
