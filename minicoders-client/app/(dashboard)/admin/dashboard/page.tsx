import { Suspense } from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";

// The admin shell resolves the administrator before this segment renders,
// so instant-navigation validation cannot run against it.
export const instant = false;

import { AccountStatusCard } from "@/components/admin/dashboard/account-status-card";
import { QuickActionsCard } from "@/components/admin/dashboard/quick-actions-card";
import { StatCards } from "@/components/admin/dashboard/stat-cards";
import { PageHeader } from "@/components/admin/ui/page-header";
import { RegistrationLineChart } from "@/components/charts/registration-line-chart";
import { RolePieChart } from "@/components/charts/role-pie-chart";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAdminStats } from "@/services/adminApi";
import type { AdminStats } from "@/utils/types";

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  let stats: AdminStats | null = null;
  let errorMessage = "Something went wrong while loading dashboard data.";

  try {
    stats = await getAdminStats();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load admin data.";
  }

  if (!stats) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Overview"
          title="Admin dashboard"
          description="Monitor accounts and content across MiniCoders."
        />

        <Card className="max-w-xl [--card-spacing:--spacing(5)]">
          <CardHeader>
            <CardTitle>Unable to load the admin dashboard</CardTitle>
            <CardDescription>
              Sign in with an administrator account and refresh the page.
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

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Admin dashboard"
        description="A snapshot of accounts, activity and content across the platform."
        actions={
          <>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/admin/users" />}
            >
              <Users className="size-4" />
              Manage users
            </Button>

            <Button nativeButton={false} render={<Link href="/admin/problems" />}>
              <Plus className="size-4" />
              New problem
            </Button>
          </>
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
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-6">
        <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        <div className="h-7 w-56 animate-pulse rounded bg-muted" />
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
    </div>
  );
}
