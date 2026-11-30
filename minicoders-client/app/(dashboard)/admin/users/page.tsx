import { Suspense } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { Pagination } from "@/components/admin/dashboard/pagination";
import { UserStatusManagement } from "@/components/admin/dashboard/user-status-management";
import { AdminSelect } from "@/components/admin/ui/admin-select";
import { FilterBar, SearchField } from "@/components/admin/ui/filter-bar";
import { PageHeader } from "@/components/admin/ui/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAdminUsers } from "@/services/adminApi";
import type { AdminUsersData, AdminUsersQuery } from "@/utils/types";

// The admin shell resolves the administrator before this segment renders, so
// instant-navigation validation cannot run against it.
export const instant = false;

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<AdminUsersQuery>;
}) {
  return (
    <Suspense fallback={<UsersSkeleton />}>
      <AdminUsersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminUsersContent({
  searchParams,
}: {
  searchParams: Promise<AdminUsersQuery>;
}) {
  const params = await searchParams;

  let data: AdminUsersData | null = null;
  let errorMessage = "Something went wrong while loading users.";

  try {
    data = await getAdminUsers(params);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load users.";
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Management"
          title="Users"
          description="Review accounts and control who can access the platform."
        />

        <Card className="max-w-xl [--card-spacing:--spacing(5)]">
          <CardHeader>
            <CardTitle>Unable to load user management</CardTitle>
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

  const { users, meta } = data;
  const hasFilters = Boolean(
    params.search?.trim() || params.role || params.status
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Management"
        title="Users"
        description="Review accounts, verify roles and control access status."
        actions={
          <p className="text-xs text-muted-foreground">
            {meta.total.toLocaleString()} account
            {meta.total === 1 ? "" : "s"} in total
          </p>
        }
      />

      <FilterBar
        note={
          hasFilters
            ? `Filters are active. ${meta.total.toLocaleString()} matching account${
                meta.total === 1 ? "" : "s"
              }.`
            : undefined
        }
      >
        <SearchField
          name="search"
          defaultValue={params.search}
          placeholder="Search by name or email address"
        />

        <div className="flex flex-col gap-2 sm:flex-row">
          <AdminSelect
            name="role"
            defaultValue={params.role ?? ""}
            placeholder="All roles"
            aria-label="Filter users by role"
            className="sm:w-44"
            options={[
              { value: "KIDS", label: "Learners" },
              { value: "ADMIN,SUPER_ADMIN", label: "Admins & super admins" },
              { value: "ADMIN", label: "Admins only" },
              { value: "SUPER_ADMIN", label: "Super admins only" },
            ]}
          />

          <AdminSelect
            name="status"
            defaultValue={params.status ?? ""}
            placeholder="All statuses"
            aria-label="Filter users by status"
            className="sm:w-40"
            options={[
              { value: "ACTIVE", label: "Active" },
              { value: "BLOCKED", label: "Blocked" },
              { value: "DELETED", label: "Deleted" },
            ]}
          />

          <Button type="submit" className="h-9 px-4">
            Apply filters
          </Button>

          <Button
            variant="outline"
            nativeButton={false}
            className="h-9"
            render={<Link href="/admin/users" />}
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>
      </FilterBar>

      <UserStatusManagement users={users} total={meta.total} />

      <Pagination
        meta={meta}
        basePath="/admin/users"
        params={{
          search: params.search,
          role: params.role,
          status: params.status,
        }}
      />
    </div>
  );
}

function UsersSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-6">
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
        <div className="h-7 w-40 animate-pulse rounded bg-muted" />
        <div className="h-4 w-80 animate-pulse rounded bg-muted/70" />
      </div>

      <div className="h-16 animate-pulse rounded-xl bg-card ring-1 ring-foreground/5" />
      <div className="h-96 animate-pulse rounded-xl bg-card ring-1 ring-foreground/5" />
    </div>
  );
}
