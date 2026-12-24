import { Suspense } from "react";
import { LoginForm } from "@/components/form/login-form";
import { AuthShell } from "@/components/form/auth-shell";

export default function LoginPage() {
    return (
        <AuthShell>
            <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
                <LoginForm />
            </Suspense>
        </AuthShell>
    );
}
