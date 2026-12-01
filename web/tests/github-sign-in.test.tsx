import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GitHubSignInButton } from "@/modules/auth/components/github-sign-in-button/github-sign-in-button";

const { social, errorToast } = vi.hoisted(() => ({ social: vi.fn(), errorToast: vi.fn() }));
vi.mock("@/lib/auth-client", () => ({ authClient: { signIn: { social } } }));
vi.mock("sonner", () => ({ toast: { error: errorToast } }));

describe("GitHub sign-in button", () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  beforeEach(() => {
    vi.clearAllMocks();
    social.mockResolvedValue({ error: null });
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it("requires the registration consent gate before starting OAuth", async () => {
    await act(async () => root.render(<GitHubSignInButton canProceed={() => false} />));
    await act(async () => container.querySelector("button")!.click());
    expect(social).not.toHaveBeenCalled();
    expect(container.querySelector("button")!.disabled).toBe(false);
  });

  it("preserves the return path and prevents repeat clicks during redirection", async () => {
    await act(async () => root.render(<GitHubSignInButton redirectTo="/projects/example?tab=comments#reply" />));
    await act(async () => container.querySelector("button")!.click());
    expect(social).toHaveBeenCalledWith({
      provider: "github",
      callbackURL: `${window.location.origin}/projects/example?tab=comments#reply`,
    });
    expect(container.querySelector("button")!.disabled).toBe(true);
    expect(container.textContent).toContain("A redirecionar...");
  });

  it.each(["api", "network"])("allows retry after a %s failure", async (failure) => {
    if (failure === "api") social.mockResolvedValue({ error: { message: "Unavailable" } });
    else social.mockRejectedValue(new Error("Offline"));
    await act(async () => root.render(<GitHubSignInButton />));
    await act(async () => container.querySelector("button")!.click());
    expect(errorToast).toHaveBeenCalledOnce();
    expect(container.querySelector("button")!.disabled).toBe(false);
    expect(container.textContent).toContain("Continuar com GitHub");
  });
});
