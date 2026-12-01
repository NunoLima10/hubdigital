import {
  Alert,
  Badge,
  Button,
  PasswordInput,
  Text,
  TextInput,
  Divider,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconAlertTriangle, IconBrandGithub, IconLock } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { useState } from "react";
import {
  type EmailSignInCredentials,
  emailSignInSchema,
} from "../../schemas/auth-schema";
import { useEmailSignIn } from "../../hooks/use-email-sign-in";
import { AuthCard } from "../auth-card/auth-card";
import { authClient } from "@/lib/auth-client";
import { useAuthOptions } from "../../hooks/use-auth-options";

export function SignInForm() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [socialPending, setSocialPending] = useState<"google" | "github" | null>(null);
  const { emailPasswordEnabled, githubEnabled } = useAuthOptions();

  async function signInWithSocial(provider: "google" | "github") {
    const providerName = provider === "github" ? "GitHub" : "Google";
    setError(null);
    setSocialPending(provider);
    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: `${window.location.origin}/`,
      });
      if (result.error) {
        setError(`Não foi possível iniciar sessão com o ${providerName}.`);
        setSocialPending(null);
      }
    } catch {
      setError(`Não foi possível iniciar sessão com o ${providerName}.`);
      setSocialPending(null);
    }
  }

  const { emailSignIn, isPending } = useEmailSignIn({
    onSuccess() {
      navigate({ to: "/" });
    },
    onError(message) {
      setError(message);
      form.resetField("password");
    },
  });

  const form = useForm<EmailSignInCredentials>({
    initialValues: {
      email: "",
      password: "",
    },
    validate: zod4Resolver(emailSignInSchema),
  });

  function handleSubmit(values: EmailSignInCredentials) {
    setError(null);
    emailSignIn(values);
  }

  return (
    <AuthCard
      title="Hub Digital"
      subtitle="Acesso restrito à equipa."
      badge={
        <Badge color="red" variant="light">
          ADMIN
        </Badge>
      }
    >
      <>
        {error && (
          <Alert
            color="red"
            variant="light"
            mb="md"
            icon={<IconAlertTriangle size={18} />}
          >
            {error}
          </Alert>
        )}

        <Button fullWidth variant="default" loading={socialPending === "google"} disabled={socialPending !== null} onClick={() => signInWithSocial("google")}>
          Continuar com Google
        </Button>
        {githubEnabled && (
          <Button fullWidth mt="sm" variant="default" leftSection={<IconBrandGithub size={18} />} loading={socialPending === "github"} disabled={socialPending !== null} onClick={() => signInWithSocial("github")}>
            Continuar com GitHub
          </Button>
        )}

        {emailPasswordEnabled && (
          <>
            <Divider label="ou" my="md" />
            <form onSubmit={form.onSubmit(handleSubmit)}>
              <TextInput
                label="Email"
                required
                autoComplete="username"
                placeholder="nome@email.com"
                {...form.getInputProps("email")}
                key={form.key("email")}
              />
              <PasswordInput
                label="Palavra-passe"
                required
                mt="md"
                autoComplete="current-password"
                {...form.getInputProps("password")}
                key={form.key("password")}
              />
              <Button
                loading={isPending}
                fullWidth
                mt="md"
                type="submit"
                leftSection={<IconLock size={16} />}
              >
                Entrar
              </Button>
            </form>
          </>
        )}

        <Text ta="center" c="dimmed" size="xs" mt="md">
          Não existe registo nesta aplicação. As contas são criadas pela equipa.
        </Text>
      </>
    </AuthCard>
  );
}
