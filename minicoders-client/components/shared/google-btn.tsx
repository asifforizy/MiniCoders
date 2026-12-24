"use client";

import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";
import { googleLogin } from "@/services/google";
import { refreshProfile } from "@/services/refresh-profile";
import { useCurtainRouter } from "@/components/shared/page-transition";



export function GoogleAuthButton() {
  const router = useCurtainRouter();

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={async (res) => {
          if (!res.credential) {
            toast.error("Google did not return a credential");
            return;
          }
          try {
            const result = await googleLogin({ idToken: res.credential });

            if (!result.success) {
              toast.error(result.message);
              return;
            }

            await refreshProfile();
            toast.success("Login successful");
            router.push("/");
            router.refresh();
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Google login failed"
            );
          }
        }}
        onError={() => toast.error("Google login failed")}
      />
    </div>
  );
}