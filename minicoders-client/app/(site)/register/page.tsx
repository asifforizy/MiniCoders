import { Suspense } from "react";
import { RegisterForm } from "@/components/form/register-form";
import { AuthShell } from "@/components/form/auth-shell";

export default function RegisterPage() {
    return (
        <AuthShell>
            <Suspense fallback={<div className="h-[28rem] animate-pulse rounded-2xl bg-muted" />}>
                <RegisterForm />
            </Suspense>
        </AuthShell>
    );
}
