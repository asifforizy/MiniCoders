import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/form/reset-pass-form";
import { AuthShell } from "@/components/form/auth-shell";

export default function ResetPasswordPage() {
    return (
        <AuthShell>
            <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
                <ResetPasswordForm />
            </Suspense>
        </AuthShell>
    );
}
