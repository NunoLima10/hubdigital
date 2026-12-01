import type { ReactNode } from "react";
import { useAuthOptions } from "../../hooks/use-auth-options";
import { SignInForm } from "../sign-in-form/sign-in-form";

export function PasswordAuthGuard({ children }: { children: ReactNode }) {
  const { emailPasswordEnabled } = useAuthOptions();
  return emailPasswordEnabled ? children : <SignInForm />;
}
