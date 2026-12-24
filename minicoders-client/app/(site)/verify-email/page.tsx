import { Suspense } from "react";
import { VerifyEmailForm } from "@/components/form/verify-email-form";
import { AuthShell } from "@/components/form/auth-shell";

export default function VerifyEmailPage() {
    return (
        <AuthShell>
            <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-muted" />}>
                <VerifyEmailForm />
            </Suspense>
        </AuthShell>
    );
}
