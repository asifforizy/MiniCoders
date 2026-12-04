import { Suspense } from "react";
import type { ReactNode } from "react";
import { LayoutDashboard } from "lucide-react";

import { AdminAccessDenied } from "@/components/admin/shell/admin-access-denied";
import type { AdminNavSection } from "@/components/admin/shell/admin-nav";
import {
  AdminShell,
  AdminShellSkeleton,
} from "@/components/admin/shell/admin-shell";
import { getMe } from "@/services/getme";

export const instant = false;

const superAdminNavSections: AdminNavSection[] = [
  {
    items: [
      {
        label: "Overview",
        href: "/super-admin/dashboard",
        icon: LayoutDashboard,
        description: "Platform metrics and account management",
      },
    ],
  },
];

async function SuperAdminArea({ children }: { children: ReactNode }) {
  const user = await getMe();

  if (!user.success) {
    return (
      <AdminAccessDenied
        title="Super admin access required"
        message={user.message}
      />
    );
  }

  const profile = user.data;

  if (profile.role !== "SUPER_ADMIN") {
    return (
      <AdminAccessDenied
        title="Super admin access required"
        message="Sign in with a super admin account to open this console."
      />
    );
  }

  return (
    <AdminShell
      profile={{
        name: profile.kids?.name || profile.name || "",
        email: profile.kids?.email || profile.email || "",
        role: profile.role,
        imageUrl: profile.imageUrl,
      }}
      sections={superAdminNavSections}
      consoleName="Super admin"
    >
      {children}
    </AdminShell>
  );
}

export default function SuperAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <SuperAdminArea>{children}</SuperAdminArea>
    </Suspense>
  );
}
