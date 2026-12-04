"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe, LogOut, Menu } from "lucide-react";

import { ModeToggle } from "@/components/shared/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";

import { getAdminPageLabel, getNavSections } from "./admin-nav";
import type { AdminNavVariant } from "./admin-nav";
import { AdminNavPanel } from "./admin-nav-panel";
import { initialsFromName, roleLabel, type AdminProfile } from "./admin-profile";
import { useAdminSignOut } from "./use-admin-sign-out";

export function AdminTopbar({
  profile,
  variant = "admin",
  consoleName = "Admin",
}: {
  profile: AdminProfile;
  variant?: AdminNavVariant;
  consoleName?: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { signOut, pending } = useAdminSignOut();
  const sections = getNavSections(variant);

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation"
            />
          }
        >
          <Menu className="size-4" />
        </SheetTrigger>

        <SheetContent side="left" className="w-72 bg-card p-0">
          <SheetTitle className="sr-only">{consoleName} navigation</SheetTitle>
          <AdminNavPanel
            profile={profile}
            variant={variant}
            consoleName={consoleName}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-col leading-tight">
        <span className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
          {consoleName}
        </span>
        <span className="truncate text-sm font-medium text-foreground">
          {getAdminPageLabel(pathname, sections)}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <ModeToggle />

        <span className="mx-1 hidden h-6 w-px bg-border sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Open account menu"
                className="flex cursor-pointer items-center gap-2 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-muted"
              />
            }
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[11px] font-semibold text-brand ring-1 ring-brand/15 ring-inset">
              {initialsFromName(profile.name, profile.email)}
            </span>

            <span className="hidden text-left leading-tight sm:block">
              <span className="block max-w-40 truncate text-xs font-medium text-foreground">
                {profile.name || "Administrator"}
              </span>
              <span className="block text-[11px] text-muted-foreground">
                {roleLabel(String(profile.role))}
              </span>
            </span>

            <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="px-1.5 py-1">
              <p className="truncate text-sm font-medium">
                {profile.name || "Administrator"}
              </p>
              <p className="truncate text-xs font-normal text-muted-foreground">
                {profile.email}
              </p>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              render={<Link href="/" />}
              className="cursor-pointer gap-2"
            >
              <Globe className="size-4" />
              View public site
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              variant="destructive"
              onClick={signOut}
              disabled={pending}
              className="cursor-pointer gap-2"
            >
              {pending ? (
                <Spinner className="size-4" />
              ) : (
                <LogOut className="size-4" />
              )}
              {pending ? "Signing out..." : "Sign out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
