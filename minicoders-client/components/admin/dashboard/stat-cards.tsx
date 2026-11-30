import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { AdminStats } from "@/utils/types";

type StatCardsProps = {
  stats: AdminStats;
};

type Tone = "brand" | "emerald" | "amber" | "sky";

const toneClasses: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand",
  emerald:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  sky: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
};

export function StatCards({ stats }: StatCardsProps) {
  const totalAccounts =
    stats.totals.users > 0 ? stats.totals.users : stats.statuses.active;
  const activeShare =
    totalAccounts > 0
      ? Math.round((stats.statuses.active / totalAccounts) * 100)
      : 0;
  const learnerShare =
    totalAccounts > 0
      ? Math.round((stats.totals.kids / totalAccounts) * 100)
      : 0;

  const cards: {
    label: string;
    value: number;
    hint: string;
    icon: typeof Users;
    href: string;
    tone: Tone;
  }[] = [
    {
      label: "Total users",
      value: stats.totals.users,
      hint: `${activeShare}% active · ${stats.statuses.active} accounts`,
      icon: Users,
      href: "/admin/users",
      tone: "brand",
    },
    {
      label: "Learners",
      value: stats.totals.kids,
      hint: `${learnerShare}% of all accounts`,
      icon: GraduationCap,
      href: "/admin/users?role=KIDS",
      tone: "emerald",
    },
    {
      label: "Administrators",
      value: stats.totals.admins + stats.totals.superAdmins,
      hint: `${stats.totals.admins} admins · ${stats.totals.superAdmins} super admins`,
      icon: ShieldCheck,
      href: "/admin/users?role=ADMIN,SUPER_ADMIN",
      tone: "amber",
    },
    {
      label: "Problems",
      value: stats.totals.problems,
      hint: "Challenges in the library",
      icon: BookOpen,
      href: "/admin/problems",
      tone: "sky",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <Link
            key={card.label}
            href={card.href}
            className="group relative flex flex-col justify-between rounded-xl bg-card p-5 shadow-xs ring-1 ring-foreground/10 transition-all outline-none hover:-translate-y-0.5 hover:shadow-md hover:ring-foreground/20 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg",
                  toneClasses[card.tone]
                )}
              >
                <Icon className="size-[18px]" />
              </span>

              <ArrowUpRight className="size-4 text-muted-foreground/50 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-muted-foreground" />
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-medium tracking-[0.1em] text-muted-foreground uppercase">
                {card.label}
              </p>

              <p className="mt-1.5 text-3xl leading-none font-semibold tracking-tight text-foreground tabular-nums">
                {card.value.toLocaleString()}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">{card.hint}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
