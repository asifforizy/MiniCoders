import { Suspense } from "react";
import type { ReactNode } from "react";

import { AdminAccessDenied } from "@/components/admin/shell/admin-access-denied";
import {
  AdminShell,
  AdminShellSkeleton,
} from "@/components/admin/shell/admin-shell";
import { getMe } from "@/services/getme";

// The shell resolves the signed-in administrator before rendering, so the
// unmatched (signed-out) branch renders instead of the child segment.
export const instant = false;

async function AdminArea({ children }: { children: ReactNode }) {
  const user = await getMe();

  if (!user.success) {
    return <AdminAccessDenied message={user.message} />;
  }

  const profile = user.data;

  return (
    <AdminShell
      profile={{
        name: profile.kids?.name || profile.name || "",
        email: profile.kids?.email || profile.email || "",
        role: profile.role,
        imageUrl: profile.imageUrl,
      }}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminArea>{children}</AdminArea>
    </Suspense>
  );
}
