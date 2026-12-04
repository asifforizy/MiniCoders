"use client";

import { usePathname } from "next/navigation";

import { Footer } from "@/components/shared/footer";

const HIDE_FOOTER_ON = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];

export function SiteFooter() {
  const pathname = usePathname();

  if (HIDE_FOOTER_ON.includes(pathname)) {
    return null;
  }

  return <Footer />;
}
