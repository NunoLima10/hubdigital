import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const options = vi.hoisted(() => ({ emailPasswordEnabled: false, githubEnabled: true }));
vi.mock("@/modules/auth/hooks/use-auth-options", () => ({ useAuthOptions: () => options }));
vi.mock("@/modules/auth/hooks/use-email-sign-in", () => ({ useEmailSignIn: () => ({ emailSignIn: vi.fn() }) }));
vi.mock("@/modules/auth/hooks/use-email-sign-up", () => ({ useEmailSignUp: () => ({ emailSignUp: vi.fn() }) }));
vi.mock("@tanstack/react-router", () => ({
  useRouter: () => ({ history: { push: vi.fn() } }),
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/modules/auth/components/google-sign-in-button/google-sign-in-button", () => ({
  GoogleSignInButton: () => <button>Continuar com Google</button>,
}));
vi.mock("@/modules/auth/components/github-sign-in-button/github-sign-in-button", () => ({
  GitHubSignInButton: () => <button>Continuar com GitHub</button>,
}));
vi.mock("@/modules/auth/components/auth-card/auth-card", () => ({
  AuthCard: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import { SignInForm } from "@/modules/auth/components/sign-in-form/sign-in-form";
import { SignUpForm } from "@/modules/auth/components/sign-up-form/sign-up-form";
import { PasswordAuthGuard } from "@/modules/auth/components/password-auth-guard/password-auth-guard";

describe("authentication options", () => {
  it.each([false, true])("shows password forms only when the API enables them (%s)", (enabled) => {
    options.emailPasswordEnabled = enabled;
    const signIn = renderToStaticMarkup(<SignInForm />);
    const signUp = renderToStaticMarkup(<SignUpForm />);
    for (const markup of [signIn, signUp]) {
      expect(markup).toContain("Continuar com Google");
      expect(markup).toContain("Continuar com GitHub");
      expect(markup.includes('type="password"')).toBe(enabled);
      expect(markup.includes('type="email"')).toBe(enabled);
    }
    expect(signIn.includes("Esqueceste a palavra-passe?")).toBe(enabled);
    expect(signUp).toContain('type="checkbox"');
    expect(signUp).toContain("Termos de utilização");
  });

  it("hides GitHub until the backend enables it", () => {
    options.githubEnabled = false;
    expect(renderToStaticMarkup(<SignInForm />)).not.toContain("Continuar com GitHub");
    expect(renderToStaticMarkup(<SignUpForm />)).not.toContain("Continuar com GitHub");
    options.githubEnabled = true;
  });

  it("replaces recovery pages with Google sign-in when passwords are disabled", () => {
    options.emailPasswordEnabled = false;
    const markup = renderToStaticMarkup(<PasswordAuthGuard><form>Recuperar</form></PasswordAuthGuard>);
    expect(markup).not.toContain("Recuperar");
    expect(markup).toContain("Continuar com Google");
  });
});
