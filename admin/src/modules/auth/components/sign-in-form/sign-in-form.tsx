import {
  Alert,
  Badge,
  Button,
  PasswordInput,
  Text,
  TextInput,
  Divider,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import {
  IconAlertTriangle,
  IconBrandGithub,
  IconKey,
  IconLock,
  IconMail,
} from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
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
  const { passwordFormEnabled, githubEnabled } = useAuthOptions();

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
    validate: schemaResolver(emailSignInSchema, { sync: true }),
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
        <Badge color="primary" variant="light">
          Admin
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

        <Button fullWidth variant="default" leftSection={<GoogleIcon />} loading={socialPending === "google"} disabled={socialPending !== null} onClick={() => signInWithSocial("google")}>
          Continuar com Google
        </Button>
        {githubEnabled && (
          <Button fullWidth mt="sm" variant="default" leftSection={<IconBrandGithub size={18} />} loading={socialPending === "github"} disabled={socialPending !== null} onClick={() => signInWithSocial("github")}>
            Continuar com GitHub
          </Button>
        )}

        {passwordFormEnabled && (
          <>
            <Divider label="ou" my="md" />
            <form onSubmit={form.onSubmit(handleSubmit)}>
              <TextInput
                label="Email"
                leftSection={<IconMail size={16} />}
                required
                autoComplete="username"
                placeholder="nome@email.com"
                {...form.getInputProps("email")}
                key={form.key("email")}
              />
              <PasswordInput
                label="Palavra-passe"
                leftSection={<IconKey size={16} />}
                required
                mt="md"
                autoComplete="current-password"
                {...form.getInputProps("password")}
                key={form.key("password")}
              />
              <Button
                loading={isPending}
                fullWidth
                mt="lg"
                type="submit"
                leftSection={<IconLock size={16} />}
              >
                Entrar
              </Button>
            </form>
          </>
        )}

        <Text ta="center" c="dimmed" size="xs" mt="xs">
          Não existe registo nesta aplicação. As contas são criadas pela equipa.
        </Text>
      </>
    </AuthCard>
  );
}

function GoogleIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
