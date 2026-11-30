import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import type { AdminPaginationMeta } from "@/utils/types";

type PaginationProps = {
  meta: AdminPaginationMeta;
  basePath: string;
  params: Record<string, string | undefined>;
};

function buildPages(current: number, total: number) {
  const pages: (number | "ellipsis")[] = [];

  for (let page = 1; page <= total; page += 1) {
    const isEdge = page === 1 || page === total;
    const isNear = Math.abs(page - current) <= 1;

    if (isEdge || isNear) {
      pages.push(page);
    } else if (pages[pages.length - 1] !== "ellipsis") {
      pages.push("ellipsis");
    }
  }

  return pages;
}

export function Pagination({ meta, basePath, params }: PaginationProps) {
  if (meta.totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const qs = new URLSearchParams();

    Object.entries({ ...params, page: String(page) }).forEach(
      ([key, value]) => {
        if (typeof value === "string" && value.trim()) {
          qs.set(key, value);
        }
      }
    );

    const query = qs.toString();

    return query ? `${basePath}?${query}` : basePath;
  };

  const start = (meta.page - 1) * meta.limit + 1;
  const end = Math.min(meta.page * meta.limit, meta.total);
  const pages = buildPages(meta.page, meta.totalPages);

  const navButton =
    "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg border border-border bg-background px-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 rounded-xl bg-card px-4 py-3 shadow-xs ring-1 ring-foreground/10 sm:flex-row"
    >
      <p className="text-xs text-muted-foreground tabular-nums">
        Showing <span className="font-medium text-foreground">{start}</span>–
        <span className="font-medium text-foreground">{end}</span> of{" "}
        <span className="font-medium text-foreground">
          {meta.total.toLocaleString()}
        </span>
      </p>

      <div className="flex items-center gap-1">
        {meta.page > 1 ? (
          <Link
            href={buildHref(meta.page - 1)}
            aria-label="Previous page"
            className={navButton}
          >
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Previous</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(navButton, "pointer-events-none opacity-40")}
          >
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Previous</span>
          </span>
        )}

        <div className="mx-1 hidden items-center gap-1 sm:flex">
          {pages.map((page, index) =>
            page === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                className="px-1 text-xs text-muted-foreground"
              >
                …
              </span>
            ) : (
              <Link
                key={page}
                href={buildHref(page)}
                aria-current={page === meta.page ? "page" : undefined}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-lg text-sm tabular-nums transition-colors",
                  page === meta.page
                    ? "bg-brand-soft font-medium text-brand"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {page}
              </Link>
            )
          )}
        </div>

        <span className="text-xs text-muted-foreground sm:hidden">
          Page {meta.page} of {meta.totalPages}
        </span>

        {meta.page < meta.totalPages ? (
          <Link
            href={buildHref(meta.page + 1)}
            aria-label="Next page"
            className={navButton}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(navButton, "pointer-events-none opacity-40")}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
