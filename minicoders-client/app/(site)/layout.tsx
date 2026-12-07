import { Suspense, cache } from "react";
import type { ReactNode } from "react";

import { Navbar } from "@/components/shared/navbar";
import { getMe } from "@/services/getme";

import { SiteFooter } from "./site-footer";

// One `/auth/me` call per request even though the navbar and footer both need it.
const getUser = cache(getMe);

async function NavbarWithUser() {
  const user = await getUser();
  return <Navbar user={user} />;
}

async function FooterWithUser() {
  const user = await getUser();
  return <SiteFooter user={user} />;
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <Suspense fallback={<div className="h-16" />}>
        <NavbarWithUser />
      </Suspense>
      {children}
      <Suspense fallback={null}>
        <FooterWithUser />
      </Suspense>
    </div>
  );
}
