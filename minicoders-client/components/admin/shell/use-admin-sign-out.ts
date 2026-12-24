"use client";

import { useState } from "react";
import { toast } from "sonner";

import { useCurtainRouter } from "@/components/shared/page-transition";
import { logout } from "@/services/logout";

export function useAdminSignOut() {
  const router = useCurtainRouter();
  const [pending, setPending] = useState(false);

  const signOut = async () => {
    if (pending) return;

    try {
      setPending(true);
      await logout();
      toast.success("Signed out successfully");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setPending(false);
      toast.error(
        error instanceof Error ? error.message : "Unable to sign out right now"
      );
    }
  };

  return { signOut, pending };
}
