import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpen,
  Gamepad2,
  LayoutDashboard,
  ListChecks,
  Target,
  Trophy,
} from "lucide-react";

import { getMe } from "@/services/getme";
import { getMyProgress } from "@/services/submissionsApi";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardEntry />
    </Suspense>
  );
}

/**
 * `/dashboard` is the generic entry point used by the navbar and footer.
 * Admins are sent to their own console, learners stay here.
 */
async function DashboardEntry() {
  const user = await getMe();

  if (!user.success) {
    redirect("/login");
  }

  if (user.data.role === "SUPER_ADMIN") {
    redirect("/super-admin/dashboard");
  }

  if (user.data.role === "ADMIN") {
    redirect("/admin/dashboard");
  }

  const progress = await getMyProgress().catch(() => null);
  const name = user.data.kids?.name || user.data.name || "Coder";

  return <KidDashboard name={name} progress={progress} />;
}

type KidDashboardProps = {
  name: string;
  progress: Awaited<ReturnType<typeof getMyProgress>>;
};

function KidDashboard({ name, progress }: KidDashboardProps) {
  const solved = progress?.totals.solved ?? 0;
  const attempts = progress?.totals.attempts ?? 0;
  const completion = Math.round(progress?.totals.completion ?? 0);
  const totalPublished = progress?.totals.totalPublished ?? 0;

  const stats = [
    { label: "Problems solved", value: solved, icon: Target },
    { label: "Total attempts", value: attempts, icon: ListChecks },
    { label: "Completion", value: `${completion}%`, icon: Trophy },
  ];

  const shortcuts = [
    {
      label: "Solve a problem",
      description: "Pick a challenge and earn points.",
      href: "/problems",
      icon: ListChecks,
    },
    {
      label: "Continue learning",
      description: "Read a lesson and try the examples.",
      href: "/learn",
      icon: BookOpen,
    },
    {
      label: "Play a game",
      description: "Practice coding through play.",
      href: "/games",
      icon: Gamepad2,
    },
    {
      label: "See rankings",
      description: "Check where you stand this week.",
      href: "/rankings",
      icon: Trophy,
    },
  ];

  return (
    <main className="container mx-auto px-6 py-16">
      <section className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-xl bg-brand-lavender/50 shadow-soft">
          <LayoutDashboard className="size-8 text-brand-purple-text" />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Hi <span className="text-gradient-brand">{name}</span>
        </h1>

        <p className="mt-4 text-muted-foreground">
          Here is your progress so far. Keep going — every problem makes you
          faster.
        </p>
      </section>

      <section className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            <stat.icon className="size-6 text-brand-purple-text" />
            <p className="mt-4 text-3xl font-bold text-foreground">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </section>

      {totalPublished > 0 ? (
        <p className="mx-auto mt-4 max-w-5xl text-sm text-muted-foreground">
          You have solved {solved} of {totalPublished} published problems.
        </p>
      ) : null}

      <section className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-2">
        {shortcuts.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft transition-colors hover:border-brand-purple/60"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-lavender/50 text-brand-purple-text">
              <item.icon className="size-6" />
            </span>

            <span>
              <span className="block font-bold text-foreground group-hover:text-brand-purple-text">
                {item.label}
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">
                {item.description}
              </span>
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <main className="container mx-auto px-6 py-16">
      <div className="mx-auto h-10 w-56 animate-pulse rounded-lg bg-muted" />
      <div className="mx-auto mt-4 h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </main>
  );
}
