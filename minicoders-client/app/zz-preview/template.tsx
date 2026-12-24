import type { ReactNode } from "react";

import { PageTransition } from "@/components/shared/page-transition";

export default function PreviewTemplate({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
