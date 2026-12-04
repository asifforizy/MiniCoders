import { Crown, GraduationCap, ShieldCheck, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import type { AdminStats } from "@/utils/types";

type StatCardsProps = {
  stats: AdminStats;
};

type Tone = "brand" | "emerald" | "amber" | "sky";

const toneClasses: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  sky: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
};

export function StatCards({ stats }: StatCardsProps) {
  const totalAccounts = stats.totals.users;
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
    tone: Tone;
  }[] = [
    {
      label: "Total users",
      value: stats.totals.users,
      hint: `${activeShare}% active · ${stats.statuses.active} accounts`,
      icon: Users,
      tone: "brand",
    },
    {
      label: "Learners",
      value: stats.totals.kids,
      hint: `${learnerShare}% of all accounts`,
      icon: GraduationCap,
      tone: "emerald",
    },
    {
      label: "Administrators",
      value: stats.totals.admins,
      hint: "Can manage users and problems",
      icon: ShieldCheck,
      tone: "amber",
    },
    {
      label: "Super admins",
      value: stats.totals.superAdmins,
      hint: "Full platform access",
      icon: Crown,
      tone: "sky",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="flex flex-col justify-between rounded-xl bg-card p-5 shadow-xs ring-1 ring-foreground/10"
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
          </div>
        );
      })}
    </div>
  );
}
