import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { DEFAULT_SIGNED_IN_PATH, safeRedirect } from "../../utils/redirect";

function GitHubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.4-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.63 0c2.15-1.46 3.09-1.15 3.09-1.15.61 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z" />
    </svg>
  );
}

export function GitHubSignInButton({
  canProceed,
  redirectTo = DEFAULT_SIGNED_IN_PATH,
}: {
  canProceed?: () => boolean;
  redirectTo?: string;
}) {
  const [isPending, setIsPending] = useState(false);

  async function signInWithGitHub() {
    if (canProceed && !canProceed()) return;
    setIsPending(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "github",
        callbackURL: `${window.location.origin}${safeRedirect(redirectTo) ?? DEFAULT_SIGNED_IN_PATH}`,
      });
      if (!error) return;
    } catch {
      // Network failures use the same recoverable state as API errors.
    }
    toast.error("Não foi possível iniciar sessão com o GitHub. Tenta novamente.");
    setIsPending(false);
  }

  return (
    <Button type="button" variant="outline" className="w-full" disabled={isPending} aria-busy={isPending} onClick={signInWithGitHub}>
      {isPending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <GitHubIcon />}
      {isPending ? "A redirecionar..." : "Continuar com GitHub"}
    </Button>
  );
}
