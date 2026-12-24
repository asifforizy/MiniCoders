import { Suspense } from "react";
import { ForgotPasswordForm } from "@/components/form/forgot-pass";
import { AuthShell } from "@/components/form/auth-shell";

export default function ForgotPasswordPage() {
    return (
        <AuthShell>
            <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-muted" />}>
                <ForgotPasswordForm />
            </Suspense>
        </AuthShell>
    );
}
