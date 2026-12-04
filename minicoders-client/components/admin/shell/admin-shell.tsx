import type { ReactNode } from "react";

import { AdminNavPanel } from "./admin-nav-panel";
import { AdminTopbar } from "./admin-topbar";
import type { AdminNavSection } from "./admin-nav";
import type { AdminProfile } from "./admin-profile";

type AdminShellProps = {
  profile: AdminProfile;
  sections?: AdminNavSection[];
  consoleName?: string;
  children: ReactNode;
};

export function AdminShell({
  profile,
  sections,
  consoleName,
  children,
}: AdminShellProps) {
  return (
    <div className="min-h-dvh bg-muted/30">
      <div className="flex">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
          <AdminNavPanel
            profile={profile}
            sections={sections}
            consoleName={consoleName}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminTopbar
            profile={profile}
            sections={sections}
            consoleName={consoleName}
          />

          <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div className="min-h-dvh bg-muted/30">
      <div className="flex">
        <div className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-4 border-r border-border bg-card p-4 lg:flex">
          <div className="flex h-8 items-center gap-2">
            <div className="size-7 animate-pulse rounded-md bg-muted" />
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
          </div>
          <div className="mt-6 space-y-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-8 animate-pulse rounded-lg bg-muted/70"
              />
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-16 items-center justify-between border-b border-border px-4 sm:px-6 lg:px-8">
            <div className="h-3 w-32 animate-pulse rounded bg-muted" />
            <div className="h-8 w-24 animate-pulse rounded-full bg-muted" />
          </div>

          <div className="mx-auto w-full max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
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
        </div>
      </div>
    </div>
  );
}
