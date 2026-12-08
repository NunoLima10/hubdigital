import { useState } from "react";
import { API } from "@/api/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Accordion,
  Alert,
  Badge,
  Button,
  Card,
  Divider,
  Group,
  Skeleton,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconCheck,
  IconGitPullRequest,
  IconInbox,
  IconRefresh,
  IconSpeakerphone,
  IconX,
} from "@tabler/icons-react";
import { EmptyState } from "@/components/empty-state/empty-state";
import { ProjectAvatar } from "@/components/entity-avatar/entity-avatar";
import { PageHeader } from "@/components/page-header/page-header";
import { ProjectReviewPanel } from "@/modules/queue/components/project-review-panel/project-review-panel";
import { announcementKindLabels, type AdminProject, type Announcement } from "@hubdigital/shared";
export const Route = createFileRoute("/_staff/community-review")({ component: CommunityReview });
type Queue = {
  announcements: {
    announcement: Pick<Announcement, "id" | "kind" | "introduction">;
    name: string;
  }[];
  revisions: {
    id: number;
    projectId: number;
    project: AdminProject | null;
    proposed: AdminProject | null;
  }[];
};
function ReviewActions({ kind, id }: { kind: "announcements" | "revisions"; id: number }) {
  const [reason, setReason] = useState("");
  const cache = useQueryClient();
  const review = useMutation({
    mutationFn: async (approve: boolean) =>
      API.post(`/admin/community-review/${kind}/${id}`, {
        approve,
        reason: approve ? undefined : reason,
      }),
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ["community-review"] });
      cache.invalidateQueries({ queryKey: ["admin", "projects"] });
    },
  });
  return (
    <Stack gap="sm">
      <Textarea
        label="Motivo da rejeição"
        description="Obrigatório para rejeitar (mínimo 10 caracteres)."
        placeholder="Explique o que precisa de ser corrigido."
        autosize
        minRows={2}
        value={reason}
        maxLength={1000}
        onChange={(event) => setReason(event.currentTarget.value)}
      />
      <Group justify="flex-end" gap="xs">
        <Button
          color="red"
          variant="light"
          leftSection={<IconX size={16} />}
          disabled={reason.trim().length < 10 || review.isPending}
          onClick={() => review.mutate(false)}
        >
          Rejeitar
        </Button>
        <Button
          leftSection={<IconCheck size={16} />}
          loading={review.isPending}
          onClick={() => review.mutate(true)}
        >
          Aprovar
        </Button>
      </Group>
      {review.isError && (
        <Alert color="red" variant="light" icon={<IconAlertTriangle size={18} />}>
          Não foi possível concluir. A proposta pode ter mudado; atualiza a fila.
        </Alert>
      )}
    </Stack>
  );
}
function CommunityReview() {
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["community-review"],
    queryFn: async () => (await API.get<{ data: Queue }>("/admin/community-review")).data.data,
  });
  const pending = data ? data.announcements.length + data.revisions.length : 0;
  return (
    <>
      <PageHeader
        icon={<IconGitPullRequest size={22} />}
        title="Anúncios e alterações"
        description="Anúncios da comunidade e alterações a projetos já publicados, à espera de aprovação."
        action={
          <Group gap="xs">
            {data && (
              <Badge size="lg" variant="default" className="tabular">
                {pending} pendente{pending === 1 ? "" : "s"}
              </Badge>
            )}
            <Button
              variant="default"
              leftSection={<IconRefresh size={16} />}
              loading={isFetching && !isLoading}
              onClick={() => void refetch()}
            >
              Atualizar fila
            </Button>
          </Group>
        }
      />
      <Stack gap="md">
        {isLoading && (
          <>
            <Skeleton h={180} radius="lg" />
            <Skeleton h={180} radius="lg" />
          </>
        )}
        {isError && (
          <Alert color="red" variant="light" icon={<IconAlertTriangle size={18} />}>
            Não foi possível carregar a fila.
          </Alert>
        )}
        {data && !data.announcements.length && !data.revisions.length && (
          <Card withBorder padding="xl">
            <EmptyState
              icon={<IconInbox size={28} />}
              title="Tudo em dia"
              description="Nenhum anúncio ou alteração pendente."
            />
          </Card>
        )}

        {data && data.announcements.length > 0 && (
          <Group gap="xs" mt="xs">
            <Title order={4}>Anúncios</Title>
            <Badge variant="default" className="tabular">
              {data.announcements.length}
            </Badge>
          </Group>
        )}
        {data?.announcements.map(({ announcement, name }) => (
          <Card key={`a-${announcement.id}`} withBorder padding="lg">
            <Stack gap="md">
              <Group gap="sm" wrap="nowrap">
                <ThemeIcon variant="light" size={40} radius="md">
                  <IconSpeakerphone size={20} />
                </ThemeIcon>
                <div>
                  <Title order={4}>{name}</Title>
                  <Badge size="sm" variant="light" mt={4}>
                    {announcementKindLabels[announcement.kind]}
                  </Badge>
                </div>
              </Group>
              <Text
                size="sm"
                p="md"
                bg="var(--mantine-color-default-hover)"
                style={{ whiteSpace: "pre-wrap", borderRadius: "var(--mantine-radius-md)" }}
              >
                {announcement.introduction}
              </Text>
              <Text size="xs" c="dimmed">
                Ao aprovar, o anúncio entra na semana atual de Cabo Verde.
              </Text>
              <Divider />
              <ReviewActions kind="announcements" id={announcement.id} />
            </Stack>
          </Card>
        ))}

        {data && data.revisions.length > 0 && (
          <Group gap="xs" mt="xs">
            <Title order={4}>Alterações a projetos</Title>
            <Badge variant="default" className="tabular">
              {data.revisions.length}
            </Badge>
          </Group>
        )}
        {data?.revisions.map((revision) => (
          <Card key={`r-${revision.id}`} withBorder padding="lg">
            <Stack gap="md">
              <Group gap="sm" wrap="nowrap">
                <ProjectAvatar
                  name={revision.project?.name ?? "?"}
                  logoUrl={revision.project?.logoUrl ?? null}
                  size={40}
                />
                <div>
                  <Text size="xs" c="dimmed" fw={500}>
                    Alterações propostas
                  </Text>
                  <Title order={4}>{revision.project?.name}</Title>
                </div>
              </Group>
              {revision.project && (
                <Accordion variant="contained" radius="md">
                  <Accordion.Item value="current">
                    <Accordion.Control>
                      <Text size="sm" fw={500}>
                        Versão pública atual
                      </Text>
                    </Accordion.Control>
                    <Accordion.Panel>
                      <ProjectReviewPanel project={revision.project} />
                    </Accordion.Panel>
                  </Accordion.Item>
                </Accordion>
              )}
              {revision.proposed && (
                <Card withBorder padding="lg" radius="md" shadow="none">
                  <Badge variant="light" mb="md">
                    Proposta
                  </Badge>
                  <ProjectReviewPanel project={revision.proposed} />
                </Card>
              )}
              <Divider />
              <ReviewActions kind="revisions" id={revision.id} />
            </Stack>
          </Card>
        ))}
      </Stack>
    </>
  );
}
