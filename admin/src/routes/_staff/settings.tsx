import { fetchSettings, patchSettings } from "@/api/admin";
import { PageHeader } from "@/components/page-header/page-header";
import { SectionCard } from "@/components/section-card/section-card";
import type { SettingsPatch } from "@hubdigital/shared";
import {
  Alert,
  Button,
  Divider,
  Group,
  Skeleton,
  Stack,
  Switch,
  Text,
  Textarea,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconDeviceFloppy,
  IconInbox,
  IconShieldCheck,
  IconSettings,
  IconSpeakerphone,
} from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/_staff/settings")({
  component: RouteComponent,
});

const SETTINGS_KEY = ["admin", "settings"];

function RouteComponent() {
  const queryClient = useQueryClient();

  const { data, isPending } = useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: fetchSettings,
  });

  const mutation = useMutation({
    mutationFn: (patch: SettingsPatch) => patchSettings(patch),
    meta: {
      invalidatesQuery: SETTINGS_KEY,
      successMessage: "Definições atualizadas.",
      errorMessage: "Não foi possível guardar as definições.",
    },
  });

  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (data) setAnnouncement(data.data["announcement.text"] ?? "");
  }, [data]);

  if (isPending || !data) {
    return (
      <Stack gap="lg" maw={760}>
        <Skeleton h={48} w={320} />
        <Skeleton h={220} radius="lg" />
        <Skeleton h={120} radius="lg" />
        <Skeleton h={200} radius="lg" />
      </Stack>
    );
  }

  const settings = data.data;
  const reviewOn = settings["moderation.review_required"];

  function update(patch: SettingsPatch) {
    mutation.mutate(patch);
    queryClient.setQueryData(SETTINGS_KEY, (previous: typeof data) =>
      previous ? { ...previous, data: { ...previous.data, ...patch } } : previous
    );
  }

  return (
    <>
      <PageHeader
        icon={<IconSettings size={22} />}
        title="Definições"
        description="Configuração da plataforma. As alterações têm efeito imediato, sem nova publicação."
      />

      <Stack gap="lg" maw={760}>
        <SectionCard
          title="Moderação"
          icon={<IconShieldCheck size={16} />}
          description="Quem passa pela fila antes de aparecer no site."
        >
          <Stack gap="md">
            <Alert
              variant="light"
              color={reviewOn ? "yellow" : "gray"}
              icon={
                reviewOn ? (
                  <IconAlertTriangle size={18} />
                ) : (
                  <IconCircleCheck size={18} />
                )
              }
            >
              {reviewOn
                ? `A revisão está ativa: cada publicação passa pela fila. ${data.meta.pendingCount} projeto(s) à espera agora.`
                : `A revisão está desativada: os projetos são publicados diretamente pelos seus autores. Ativá-la afeta todos os projetos — as próximas publicações passam a esperar por si, incluindo os ${data.meta.draftCount} rascunho(s) existentes quando forem publicados.`}
            </Alert>

            <Switch
              checked={reviewOn}
              onChange={(event) =>
                update({
                  "moderation.review_required": event.currentTarget.checked,
                })
              }
              label="Exigir revisão antes de publicar"
              description="Uma publicação entra em «Em revisão» em vez de ir diretamente para o site."
            />

            <Switch
              checked={settings["moderation.announcements_review_required"]}
              onChange={(event) =>
                update({
                  "moderation.announcements_review_required":
                    event.currentTarget.checked,
                })
              }
              label="Exigir revisão dos anúncios da comunidade"
              description="Os anúncios esperam aprovação em «Revisão da comunidade» antes de aparecerem na página inicial. Independente da revisão de projetos."
            />

            <Divider />

            <Switch
              checked={settings["moderation.auto_approve_trusted"]}
              onChange={(event) =>
                update({
                  "moderation.auto_approve_trusted":
                    event.currentTarget.checked,
                })
              }
              label="Responsáveis de confiança não passam pela fila"
              description="Vale para projetos e anúncios. Só tem efeito enquanto a revisão respetiva estiver ativa."
            />
          </Stack>
        </SectionCard>

        <SectionCard
          title="Submissões"
          icon={<IconInbox size={16} />}
          description="O formulário de submissão do site."
        >
          <Stack gap="md">
            <Switch
              checked={settings["submissions.open"]}
              onChange={(event) =>
                update({ "submissions.open": event.currentTarget.checked })
              }
              label="Aceitar novas submissões"
              description="Desativar mostra uma mensagem de manutenção no formulário de submissão."
            />
          </Stack>
        </SectionCard>

        <SectionCard
          title="Anúncio"
          icon={<IconSpeakerphone size={16} />}
          description="Aparece no topo do site público. Deixe vazio para não mostrar nada."
        >
          <Stack gap="md">
            <Textarea
              value={announcement}
              onChange={(event) => setAnnouncement(event.currentTarget.value)}
              maxLength={280}
              autosize
              minRows={2}
              placeholder="Ex.: O ranking desta semana fecha domingo às 23h59."
            />

            <Group justify="space-between">
              <Text
                size="xs"
                c={announcement.length >= 260 ? "orange" : "dimmed"}
                className="tabular"
              >
                {announcement.length}/280
              </Text>
              <Button
                leftSection={<IconDeviceFloppy size={16} />}
                loading={mutation.isPending}
                disabled={
                  (announcement.trim() || null) ===
                  (settings["announcement.text"] ?? null)
                }
                onClick={() =>
                  update({ "announcement.text": announcement.trim() || null })
                }
              >
                Guardar anúncio
              </Button>
            </Group>
          </Stack>
        </SectionCard>
      </Stack>
    </>
  );
}
