"use client";

import { usePathname } from "next/navigation";

import { Footer } from "@/components/shared/footer";
import type { GetMeResponse } from "@/utils/types";

const HIDE_FOOTER_ON = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];

type SiteFooterProps = {
  user: GetMeResponse;
};

export function SiteFooter({ user }: SiteFooterProps) {
  const pathname = usePathname();

  if (HIDE_FOOTER_ON.includes(pathname)) {
    return null;
  }

  return <Footer user={user} />;
}
