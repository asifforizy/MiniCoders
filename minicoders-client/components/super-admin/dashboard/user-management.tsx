"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { makeUserAdmin, updateUserStatus } from "@/services/superAdminApi";
import type { AdminUser, UserRole, UserStatus } from "@/utils/types";

type UserManagementProps = {
  users: AdminUser[];
  total: number;
};

const roleClasses: Record<UserRole, string> = {
  SUPER_ADMIN: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  ADMIN: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  KIDS: "bg-muted text-muted-foreground",
};

const statusClasses: Record<UserStatus, string> = {
  ACTIVE: "text-emerald-600 dark:text-emerald-400",
  BLOCKED: "text-red-600 dark:text-red-400",
  DELETED: "text-muted-foreground",
};

function roleLabel(role: UserRole) {
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function UserManagement({ users, total }: UserManagementProps) {
  const router = useRouter();

  const [pendingStatusId, setPendingStatusId] = useState<string | null>(null);
  const [promotingId, setPromotingId] = useState<string | null>(null);

  const handleStatusChange = async (user: AdminUser, status: UserStatus) => {
    if (status === user.status) return;

    setPendingStatusId(user.id);

    const result = await updateUserStatus(user.id, status);

    setPendingStatusId(null);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(`${user.name}'s status updated to ${status.toLowerCase()}`);
    router.refresh();
  };

  const handleMakeAdmin = async (user: AdminUser) => {
    if (!window.confirm(`Promote ${user.name} to admin?`)) {
      return;
    }

    setPromotingId(user.id);

    const result = await makeUserAdmin(user.id);

    setPromotingId(null);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(`${user.name} is now an admin`);
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>User management</CardTitle>
        <CardDescription>
          {total.toLocaleString()} account{total === 1 ? "" : "s"} match the
          current filters. Manage account status and promote users to admin.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[880px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <th className="px-3 py-2.5 font-medium">User</th>
                <th className="px-3 py-2.5 font-medium">Role</th>
                <th className="px-3 py-2.5 font-medium">Verified</th>
                <th className="px-3 py-2.5 font-medium">Joined</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-12 text-center text-muted-foreground"
                  >
                    No users match your filters.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-3 py-2.5">
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </td>

                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${roleClasses[user.role]}`}
                      >
                        {roleLabel(user.role)}
                      </span>
                    </td>

                    <td className="px-3 py-2.5 text-xs text-muted-foreground">
                      {user.emailVerified ? "Yes" : "No"}
                    </td>

                    <td className="px-3 py-2.5 text-xs text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        {pendingStatusId === user.id && (
                          <Spinner className="size-3.5 text-muted-foreground" />
                        )}

                        <select
                          value={user.status}
                          disabled={pendingStatusId === user.id}
                          onChange={(event) =>
                            handleStatusChange(
                              user,
                              event.target.value as UserStatus
                            )
                          }
                          aria-label={`Status for ${user.name}`}
                          className={`h-8 rounded-lg border border-input bg-transparent px-2 text-xs font-medium outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 dark:bg-input/30 ${statusClasses[user.status]}`}
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="BLOCKED">Blocked</option>
                          <option value="DELETED">Deleted</option>
                        </select>
                      </div>
                    </td>

                    <td className="px-3 py-2.5 text-right">
                      {user.role === "KIDS" ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            promotingId === user.id || user.status === "BLOCKED"
                          }
                          title={
                            user.status === "BLOCKED"
                              ? "Unblock the user before making them an admin"
                              : undefined
                          }
                          onClick={() => handleMakeAdmin(user)}
                        >
                          {promotingId === user.id ? (
                            <Spinner className="size-3.5" />
                          ) : (
                            <ShieldCheck className="size-3.5" />
                          )}
                          Make admin
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {user.role === "ADMIN" ? "Admin" : "Super admin"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
