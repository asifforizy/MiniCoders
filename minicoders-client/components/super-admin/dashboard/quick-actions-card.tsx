import Link from "next/link";
import { ChevronRight, Globe, ShieldAlert, UserCog, Users } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type QuickActionsCardProps = {
  blocked: number;
};

export function QuickActionsCard({ blocked }: QuickActionsCardProps) {
  const actions = [
    {
      label: "Manage users",
      description: "Update account status and access",
      href: "/super-admin/users",
      icon: Users,
    },
    {
      label: "Promote admins",
      description: "Give trusted users admin access",
      href: "/super-admin/users?role=KIDS&status=ACTIVE",
      icon: UserCog,
    },
    {
      label: "Review blocked",
      description:
        blocked > 0
          ? `${blocked} account${blocked === 1 ? "" : "s"} need attention`
          : "No blocked accounts right now",
      href: "/super-admin/users?status=BLOCKED",
      icon: ShieldAlert,
    },
    {
      label: "Public site",
      description: "Open the learner experience",
      href: "/",
      icon: Globe,
    },
  ];

  return (
    <Card className="h-full [--card-spacing:--spacing(5)]">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="text-sm font-semibold">Quick actions</CardTitle>
        <CardDescription className="text-xs">
          Super admin tools and shortcuts
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-4">
        <div className="space-y-0.5">
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.label}
                href={action.href}
                className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-brand-soft group-hover:text-brand">
                  <Icon className="size-4" />
                </span>

                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {action.label}
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {action.description}
                  </span>
                </span>

                <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
