"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  CheckCircle2,
  ChevronDown,
  Lock,
  RotateCcw,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { updateUserStatus } from "@/services/adminApi";
import type { AdminUser, UserRole, UserStatus } from "@/utils/types";

type UserStatusManagementProps = {
  users: AdminUser[];
  total: number;
};

const roleClasses: Record<UserRole, string> = {
  SUPER_ADMIN:
    "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400",
  ADMIN: "bg-brand-soft text-brand ring-brand/20",
  KIDS: "bg-muted text-muted-foreground ring-border",
};

const statusStyles: Record<
  UserStatus,
  { label: string; labelClass: string; pillClass: string; dot: string }
> = {
  ACTIVE: {
    label: "Active",
    labelClass: "text-emerald-600 dark:text-emerald-400",
    pillClass: "bg-emerald-500/10",
    dot: "bg-emerald-500",
  },
  BLOCKED: {
    label: "Blocked",
    labelClass: "text-destructive",
    pillClass: "bg-destructive/10",
    dot: "bg-destructive",
  },
  DELETED: {
    label: "Deleted",
    labelClass: "text-foreground/70",
    pillClass: "bg-muted",
    dot: "bg-muted-foreground/50",
  },
};

const statusOptions: { value: UserStatus; icon: typeof Check }[] = [
  { value: "ACTIVE", icon: Check },
  { value: "BLOCKED", icon: Ban },
  { value: "DELETED", icon: Trash2 },
];

function roleLabel(role: UserRole) {
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function initials(name: string, email: string) {
  const source = name.trim() || email.trim();
  const parts = source.split(/[\s.@_-]+/).filter(Boolean);
  const first = parts[0] ?? "";
  const second = parts[1] ?? "";

  return (first.charAt(0) + second.charAt(0)).toUpperCase() || "?";
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function UserStatusManagement({
  users,
  total,
}: UserStatusManagementProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const handleStatusChange = async (user: AdminUser, status: UserStatus) => {
    if (status === user.status) return;

    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
      toast.error("Admin and super admin accounts cannot be blocked or deleted");
      return;
    }

    setPendingId(user.id);

    const result = await updateUserStatus(user.id, status);

    setPendingId(null);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(`${user.name}'s status updated to ${status.toLowerCase()}`);
    router.refresh();
  };

  return (
    <Card className="[--card-spacing:--spacing(0)]">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b border-border p-5">
        <div className="space-y-1">
          <CardTitle className="text-sm font-semibold">All accounts</CardTitle>
          <CardDescription className="text-xs">
            {total.toLocaleString()} account{total === 1 ? "" : "s"} match the
            current filters · block, restore or remove access
          </CardDescription>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => router.refresh()}
        >
          <RotateCcw className="size-3.5" />
          Refresh
        </Button>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] table-fixed text-sm">
            <colgroup>
              <col className="w-[32%]" />
              <col className="w-[15%]" />
              <col className="w-[15%]" />
              <col className="w-[16%]" />
              <col className="w-[22%]" />
            </colgroup>

            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                <th className="px-5 py-2.5 font-medium">Account</th>
                <th className="px-4 py-2.5 font-medium">Role</th>
                <th className="px-4 py-2.5 font-medium">Verification</th>
                <th className="px-4 py-2.5 font-medium">Joined</th>
                <th className="px-5 py-2.5 text-right font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <p className="text-sm font-medium text-foreground">
                      No accounts found
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Try a different search term or clear the filters.
                    </p>
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const status = statusStyles[user.status];
                  const isPrivileged =
                    user.role === "ADMIN" || user.role === "SUPER_ADMIN";
                  const isPending = pendingId === user.id;

                  return (
                    <tr
                      key={user.id}
                      className="border-b border-border transition-colors last:border-0 hover:bg-muted/40"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground/70 ring-1 ring-border ring-inset">
                            {initials(user.name, user.email)}
                          </span>

                          <div className="min-w-0 leading-tight">
                            <p className="truncate font-medium text-foreground">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
                            roleClasses[user.role]
                          )}
                        >
                          {roleLabel(user.role)}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
                          {user.emailVerified ? (
                            <>
                              <CheckCircle2 className="size-3.5 text-emerald-500" />
                              Verified
                            </>
                          ) : (
                            <>
                              <XCircle className="size-3.5 text-muted-foreground/70" />
                              Pending
                            </>
                          )}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end">
                          {isPending ? (
                            <Spinner className="size-4 text-muted-foreground" />
                          ) : isPrivileged ? (
                            <span
                              title="Admin and super admin accounts cannot be blocked or deleted"
                              className={cn(
                                "inline-flex h-7 min-w-[92px] items-center justify-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium",
                                status.pillClass,
                                status.labelClass
                              )}
                            >
                              <span
                                className={cn("size-1.5 rounded-full", status.dot)}
                              />
                              {status.label}
                              <Lock className="size-3 opacity-60" />
                            </span>
                          ) : (
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <button
                                    type="button"
                                    aria-label={`Change status for ${user.name}`}
                                    className={cn(
                                      "inline-flex h-7 min-w-[92px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium ring-1 ring-border transition-colors ring-inset hover:ring-foreground/20",
                                      status.pillClass,
                                      status.labelClass
                                    )}
                                  />
                                }
                              >
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    status.dot
                                  )}
                                />
                                {status.label}
                                <ChevronDown className="size-3 opacity-60" />
                              </DropdownMenuTrigger>

                              <DropdownMenuContent
                                align="end"
                                className="w-44"
                              >
                                <DropdownMenuLabel className="text-[11px] tracking-wide text-muted-foreground uppercase">
                                  Set status
                                </DropdownMenuLabel>

                                <DropdownMenuSeparator />

                                {statusOptions.map((option) => {
                                  const Icon = option.icon;

                                  return (
                                    <DropdownMenuItem
                                      key={option.value}
                                      onClick={() =>
                                        handleStatusChange(user, option.value)
                                      }
                                      disabled={option.value === user.status}
                                      className="cursor-pointer gap-2"
                                    >
                                      <Icon className="size-4" />
                                      {statusStyles[option.value].label}
                                    </DropdownMenuItem>
                                  );
                                })}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
