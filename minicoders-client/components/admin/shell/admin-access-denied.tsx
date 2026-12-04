import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

type AdminAccessDeniedProps = {
  title?: string;
  message?: string;
};

export function AdminAccessDenied({ title, message }: AdminAccessDeniedProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/30 px-4 py-16">
      <div className="w-full max-w-sm rounded-xl bg-card p-6 text-center shadow-sm ring-1 ring-foreground/10">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-5" />
        </span>

        <h1 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
          {title ?? "Administrator access required"}
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          {message ?? "Sign in with an administrator account to open the admin console."}
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <Button nativeButton={false} render={<Link href="/login" />}>
            Sign in
          </Button>

          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href="/" />}
          >
            Back to home
          </Button>
        </div>
      </div>
    </div>
  );
}
