import type { ReactNode } from "react";

import { PageTransition } from "@/components/shared/page-transition";

export default function SuperAdminTemplate({
  children,
}: {
  children: ReactNode;
}) {
  return <PageTransition>{children}</PageTransition>;
}
