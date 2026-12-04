import { Suspense } from "react";
import Link from "next/link";
import { Globe } from "lucide-react";

import { AccountStatusCard } from "@/components/admin/dashboard/account-status-card";
import { PageHeader } from "@/components/admin/ui/page-header";
import { RegistrationLineChart } from "@/components/charts/registration-line-chart";
import { RolePieChart } from "@/components/charts/role-pie-chart";
import { QuickActionsCard } from "@/components/super-admin/dashboard/quick-actions-card";
import { StatCards } from "@/components/super-admin/dashboard/stat-cards";
import { UserManagement } from "@/components/super-admin/dashboard/user-management";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSuperAdminStats, getSuperAdminUsers } from "@/services/superAdminApi";
import type { AdminStats, AdminUser } from "@/utils/types";

export const instant = false;

type DashboardData = {
  stats: AdminStats;
  users: AdminUser[];
};

export default function SuperAdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <SuperAdminDashboardContent />
    </Suspense>
  );
}

async function SuperAdminDashboardContent() {
  let data: DashboardData | null = null;
  let errorMessage = "Something went wrong while loading dashboard data.";

  try {
    data = await loadDashboardData();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load dashboard data.";
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Overview"
          title="Super admin dashboard"
          description="Monitor the platform, manage accounts, and assign admin roles."
        />

        <Card className="max-w-xl [--card-spacing:--spacing(5)]">
          <CardHeader>
            <CardTitle>Unable to load the super admin dashboard</CardTitle>
            <CardDescription>
              Sign in with a super admin account and refresh the page.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { stats, users } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Super admin dashboard"
        description="A snapshot of accounts, roles, and access across the platform."
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/" />}
          >
            <Globe className="size-4" />
            View public site
          </Button>
        }
      />

      <StatCards stats={stats} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RegistrationLineChart data={stats.registrations} />
        </div>

        <RolePieChart data={stats.roles} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AccountStatusCard statuses={stats.statuses} />
        </div>

        <QuickActionsCard blocked={stats.statuses.blocked} />
      </div>

      <UserManagement users={users} />
    </div>
  );
}

async function loadDashboardData(): Promise<DashboardData> {
  const [stats, users] = await Promise.all([
    getSuperAdminStats(),
    getSuperAdminUsers(),
  ]);

  return { stats, users };
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-6">
        <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        <div className="h-7 w-64 animate-pulse rounded bg-muted" />
        <div className="h-4 w-80 animate-pulse rounded bg-muted/70" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-xl bg-card ring-1 ring-foreground/5"
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-80 animate-pulse rounded-xl bg-card ring-1 ring-foreground/5 lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-xl bg-card ring-1 ring-foreground/5" />
      </div>

      <div className="h-96 animate-pulse rounded-xl bg-card ring-1 ring-foreground/5" />
    </div>
  );
}
