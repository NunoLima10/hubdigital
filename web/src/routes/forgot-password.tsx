import { privatePageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { AuthPageLayout } from "@/modules/auth/components/auth-page-layout/auth-page-layout";
import { ForgotPassword } from "@/modules/auth/components/forgot-password/forgot-password";
import { GuestGuard } from "@/modules/auth/components/guest-guard/guest-guard";
import { PasswordAuthGuard } from "@/modules/auth/components/password-auth-guard/password-auth-guard";

export const Route = createFileRoute("/forgot-password")({
  head: () => privatePageHead("Recuperar palavra-passe"),
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <GuestGuard>
      <AuthPageLayout>
        <PasswordAuthGuard><ForgotPassword /></PasswordAuthGuard>
      </AuthPageLayout>
    </GuestGuard>
  );
}
