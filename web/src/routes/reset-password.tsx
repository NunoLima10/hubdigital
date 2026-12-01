import { privatePageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { AuthPageLayout } from "@/modules/auth/components/auth-page-layout/auth-page-layout";
import { GuestGuard } from "@/modules/auth/components/guest-guard/guest-guard";
import { ResetPassword } from "@/modules/auth/components/reset-password/reset-password";
import { PasswordAuthGuard } from "@/modules/auth/components/password-auth-guard/password-auth-guard";

export const Route = createFileRoute("/reset-password")({
  head: () => privatePageHead("Nova palavra-passe"),
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <GuestGuard>
      <AuthPageLayout>
        <PasswordAuthGuard><ResetPassword /></PasswordAuthGuard>
      </AuthPageLayout>
    </GuestGuard>
  );
}
