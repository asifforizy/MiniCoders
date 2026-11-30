import { Suspense } from "react";
import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";

// The admin shell resolves the administrator before this segment renders,
// so instant-navigation validation cannot run against it.
export const instant = false;

import { Pagination } from "@/components/admin/dashboard/pagination";
import { ProblemManagement } from "@/components/admin/dashboard/problem-management";
import { AdminSelect } from "@/components/admin/ui/admin-select";
import { PageHeader } from "@/components/admin/ui/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getAdminProblems } from "@/services/adminApi";
import type { AdminProblemsData, AdminProblemsQuery } from "@/utils/types";

export default function AdminProblemsPage({
  searchParams,
}: {
  searchParams: Promise<AdminProblemsQuery>;
}) {
  return (
    <Suspense fallback={<ProblemsSkeleton />}>
      <AdminProblemsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminProblemsContent({
  searchParams,
}: {
  searchParams: Promise<AdminProblemsQuery>;
}) {
  const params = await searchParams;

  let data: AdminProblemsData | null = null;
  let errorMessage = "Something went wrong while loading problems.";

  try {
    data = await getAdminProblems(params);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load problems.";
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Management"
          title="Problems"
          description="Create and maintain the coding challenge library."
        />

        <Card className="max-w-xl [--card-spacing:--spacing(5)]">
          <CardHeader>
            <CardTitle>Unable to load problem management</CardTitle>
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

  const { problems, meta } = data;
  const hasFilters = Boolean(
    params.search?.trim() || params.difficulty || params.published
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Management"
        title="Problems"
        description="Review published and draft challenges, then add or edit them with their test cases."
        actions={
          <p className="text-xs text-muted-foreground">
            {meta.total.toLocaleString()} problem
            {meta.total === 1 ? "" : "s"} in total
          </p>
        }
      />

      <form
        method="GET"
        className="rounded-xl bg-card p-3 shadow-xs ring-1 ring-foreground/10"
      >
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              type="text"
              name="search"
              defaultValue={params.search ?? ""}
              placeholder="Search by title, description or topic"
              className="h-9 pl-9"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <AdminSelect
              name="difficulty"
              defaultValue={params.difficulty ?? ""}
              placeholder="All difficulties"
              aria-label="Filter problems by difficulty"
              className="sm:w-44"
              options={[
                { value: "EASY", label: "Easy" },
                { value: "MEDIUM", label: "Medium" },
                { value: "HARD", label: "Hard" },
                { value: "EXPERT", label: "Expert" },
              ]}
            />

            <AdminSelect
              name="published"
              defaultValue={params.published ?? ""}
              placeholder="All statuses"
              aria-label="Filter problems by status"
              className="sm:w-40"
              options={[
                { value: "true", label: "Published" },
                { value: "false", label: "Draft" },
              ]}
            />

            <Button type="submit" className="h-9 px-4">
              Apply filters
            </Button>

            <Button
              variant="outline"
              nativeButton={false}
              className="h-9"
              render={<Link href="/admin/problems" />}
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          </div>
        </div>

        {hasFilters ? (
          <p className="mt-2.5 border-t border-border pt-2.5 text-[11px] text-muted-foreground">
            Filters are active. {meta.total.toLocaleString()} matching problem
            {meta.total === 1 ? "" : "s"}.
          </p>
        ) : null}
      </form>

      <ProblemManagement problems={problems} total={meta.total} />

      <Pagination
        meta={meta}
        basePath="/admin/problems"
        params={{
          search: params.search,
          difficulty: params.difficulty,
          published: params.published,
        }}
      />
    </div>
  );
}

function ProblemsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-6">
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
        <div className="h-7 w-44 animate-pulse rounded bg-muted" />
        <div className="h-4 w-96 animate-pulse rounded bg-muted/70" />
      </div>

      <div className="h-16 animate-pulse rounded-xl bg-card ring-1 ring-foreground/5" />
      <div className="h-96 animate-pulse rounded-xl bg-card ring-1 ring-foreground/5" />
    </div>
  );
}
