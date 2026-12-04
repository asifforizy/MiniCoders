"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpLeft, LogOut } from "lucide-react";

import Logo from "@/assets/logo";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

import {
  getNavSections,
  isAdminNavActive,
  type AdminNavItem,
  type AdminNavVariant,
} from "./admin-nav";
import { initialsFromName, roleLabel, type AdminProfile } from "./admin-profile";
import { useAdminSignOut } from "./use-admin-sign-out";

type AdminNavPanelProps = {
  profile: AdminProfile;
  variant?: AdminNavVariant;
  consoleName?: string;
  onNavigate?: () => void;
  className?: string;
};

function NavLink({
  item,
  active,
  onNavigate,
}: {
  item: AdminNavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={item.description}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
        active
          ? "bg-brand-soft font-medium text-brand"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0 transition-colors",
          active ? "text-brand" : "text-muted-foreground/70 group-hover:text-foreground"
        )}
      />
      <span className="truncate">{item.label}</span>

      <span
        className={cn(
          "ml-auto size-1.5 rounded-full transition-opacity",
          active ? "bg-brand opacity-100" : "opacity-0"
        )}
      />
    </Link>
  );
}

export function AdminNavPanel({
  profile,
  variant = "admin",
  consoleName = "Admin",
  onNavigate,
  className,
}: AdminNavPanelProps) {
  const pathname = usePathname();
  const { signOut, pending } = useAdminSignOut();
  const sections = getNavSections(variant);

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-5">
        <Logo className="h-7 w-auto" />

        <div className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm font-semibold tracking-tight">
            MiniCoders
          </span>
          <span className="text-[11px] text-muted-foreground">
            {consoleName} console
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {sections.map((section, index) => (
          <div key={section.title ?? `section-${index}`} className="space-y-1">
            {section.title ? (
              <p className="px-2.5 pb-1 text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                {section.title}
              </p>
            ) : null}

            {section.items.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={isAdminNavActive(pathname, item.href)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-border p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowUpLeft className="size-4 shrink-0 text-muted-foreground/70" />
          Back to site
        </Link>

        <div className="flex items-center gap-2.5 rounded-lg border border-border bg-background/60 p-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[11px] font-semibold text-brand ring-1 ring-brand/15 ring-inset">
            {initialsFromName(profile.name, profile.email)}
          </span>

          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-xs font-medium text-foreground">
              {profile.name || "Administrator"}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {roleLabel(String(profile.role))}
            </p>
          </div>

          <button
            type="button"
            onClick={signOut}
            disabled={pending}
            aria-label="Sign out"
            title="Sign out"
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          >
            {pending ? (
              <Spinner className="size-3.5" />
            ) : (
              <LogOut className="size-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
