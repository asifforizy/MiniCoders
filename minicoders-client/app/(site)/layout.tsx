import { Suspense } from "react";
import type { ReactNode } from "react";

import { Navbar } from "@/components/shared/navbar";
import { getMe } from "@/services/getme";

import { SiteFooter } from "./site-footer";

async function NavbarWithUser() {
  const user = await getMe();
  return <Navbar user={user} />;
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <Suspense fallback={<div className="h-16" />}>
        <NavbarWithUser />
      </Suspense>
      {children}
      <Suspense fallback={null}>
        <SiteFooter />
      </Suspense>
    </div>
  );
}
