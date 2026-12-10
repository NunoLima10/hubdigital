import {
  approveProject,
  fetchProject,
  hideProject,
  rejectProject,
  restoreProject,
  setPublisherTrusted,
  unhideProject,
  unpublishProject,
} from "@/api/admin";
import { AuditHistory } from "@/components/audit-history/audit-history";
import { ProjectAvatar, UserAvatar } from "@/components/entity-avatar/entity-avatar";
import { UserLink } from "@/components/entity-link/entity-link";
import { PageHeader } from "@/components/page-header/page-header";
import { ReasonModal } from "@/components/reason-modal/reason-modal";
import { SectionCard } from "@/components/section-card/section-card";
import {
  HiddenBadge,
  ProjectStatusBadge,
  TrustedBadge,
} from "@/components/status-badge/status-badge";
import { CommentsTable } from "@/modules/comments/components/comments-table/comments-table";
import { ProjectReviewPanel } from "@/modules/queue/components/project-review-panel/project-review-panel";
import { ProjectBadgesCard } from "@/modules/badges/project-badges-card";
import { relativeTime } from "@/utils/relative-time";
import {
  Alert,
  Button,
  Card,
  Grid,
  Group,
  Skeleton,
  Stack,
  Text,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconArrowBackUp,
  IconBriefcase,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconFileDescription,
  IconHistory,
  IconMessage,
  IconShieldCheck,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_staff/projects/$id")({
  component: RouteComponent,
});

function RouteComponent() {
  const { id } = Route.useParams();
  const projectId = Number(id);
  const queryKey = ["admin", "project", projectId];

  const [hideOpened, hideModal] = useDisclosure(false);
  const [rejectOpened, rejectModal] = useDisclosure(false);
  const [unpublishOpened, unpublishModal] = useDisclosure(false);

  const { data: project, isPending } = useQuery({
    queryKey,
    queryFn: () => fetchProject(projectId),
  });

  function action<T>(
    fn: (input: T) => Promise<unknown>,
    successMessage: string,
    onSuccess?: () => void
  ) {
    return {
      mutationFn: fn,
      meta: {
        invalidatesQuery: queryKey,
        successMessage,
        errorMessage: "A ação não pôde ser concluída.",
      },
      onSuccess,
    };
  }

  const approve = useMutation(
    action(() => approveProject(projectId), "Projeto aprovado.")
  );
  const reject = useMutation(
    action(
      (reason: string) => rejectProject(projectId, reason),
      "Projeto rejeitado.",
      rejectModal.close
    )
  );
  const unpublish = useMutation(
    action(
      (reason: string) => unpublishProject(projectId, reason),
      "Projeto despublicado.",
      unpublishModal.close
    )
  );
  const restore = useMutation(
    action(() => restoreProject(projectId), "Projeto restaurado.")
  );
  const hide = useMutation(
    action(
      (reason: string) => hideProject(projectId, reason),
      "Projeto ocultado. O autor vê o motivo.",
      hideModal.close
    )
  );
  const unhide = useMutation(
    action(() => unhideProject(projectId), "Projeto novamente visível.")
  );
  const trust = useMutation(
    action(
      (trusted: boolean) =>
        setPublisherTrusted(project!.publisher!.id, trusted),
      "Estado de confiança atualizado."
    )
  );

  if (isPending || !project) return <DetailSkeleton />;

  return (
    <>
      <PageHeader
        back={{ to: "/projects", label: "Todos os projetos" }}
        leading={
          <ProjectAvatar
            name={project.name}
            logoUrl={project.logoUrl}
            size={56}
            radius="lg"
          />
        }
        title={project.name}
        description={
          <Group gap="xs">
            <ProjectStatusBadge status={project.status} />
            {project.shadowBannedAt && <HiddenBadge />}
            <Text span size="sm" c="dimmed">
              /{project.slug}
            </Text>
          </Group>
        }
      />

      <Stack gap="md">
        {project.deletedAt && (
          <Alert
            color="red"
            variant="light"
            title="Eliminado pelo autor"
            icon={<IconTrash size={18} />}
          >
            <Group justify="space-between">
              <Text size="sm">
                Eliminado {relativeTime(project.deletedAt)}. Continua fora do
                site até ser restaurado.
              </Text>
              <Button
                size="xs"
                variant="light"
                leftSection={<IconArrowBackUp size={14} />}
                loading={restore.isPending}
                onClick={() => restore.mutate(undefined as never)}
              >
                Restaurar
              </Button>
            </Group>
          </Alert>
        )}

        {project.shadowBannedAt && (
          <Alert
            color="orange"
            variant="light"
            title="Projeto ocultado"
            icon={<IconEyeOff size={18} />}
          >
            <Text size="sm">
              Oculto desde {relativeTime(project.shadowBannedAt)}. O autor
              continua a vê-lo e sabe o motivo: «{project.shadowBanReason}»
            </Text>
          </Alert>
        )}

        {project.status === "rejected" && project.rejectionReason && (
          <Alert
            color="red"
            variant="light"
            title="Rejeitado"
            icon={<IconX size={18} />}
          >
            <Text size="sm">«{project.rejectionReason}»</Text>
          </Alert>
        )}

        <Card withBorder padding="sm">
          <Group gap="xs" wrap="wrap">
            <Text size="sm" fw={500} c="dimmed" px="xs" mr="auto">
              Ações de moderação
            </Text>
            {project.status === "pending" && (
              <>
                <Button
                  leftSection={<IconCheck size={16} />}
                  loading={approve.isPending}
                  onClick={() => approve.mutate(undefined as never)}
                >
                  Aprovar
                </Button>
                <Button
                  variant="light"
                  color="red"
                  leftSection={<IconX size={16} />}
                  onClick={rejectModal.open}
                >
                  Rejeitar
                </Button>
              </>
            )}

            {project.status === "published" && (
              <Button
                variant="default"
                leftSection={<IconArrowBackUp size={16} />}
                onClick={unpublishModal.open}
              >
                Despublicar
              </Button>
            )}

            {project.shadowBannedAt ? (
              <Button
                variant="default"
                leftSection={<IconEye size={16} />}
                loading={unhide.isPending}
                onClick={() => unhide.mutate(undefined as never)}
              >
                Reexpor
              </Button>
            ) : (
              <Button
                variant="default"
                color="orange"
                leftSection={<IconEyeOff size={16} />}
                onClick={hideModal.open}
              >
                Ocultar
              </Button>
            )}

            {project.publisher && (
              <Button
                variant="default"
                leftSection={<IconShieldCheck size={16} />}
                loading={trust.isPending}
                onClick={() => trust.mutate(!project.publisher!.trustedAt)}
              >
                {project.publisher.trustedAt
                  ? "Retirar confiança"
                  : "Marcar como confiança"}
              </Button>
            )}
          </Group>
        </Card>

        <Grid>
          <Grid.Col span={{ base: 12, lg: 7 }}>
            <SectionCard
              title="Pré-visualização"
              icon={<IconFileDescription size={16} />}
              description="Como aparece aos visitantes do site."
            >
              <ProjectReviewPanel project={project} />
            </SectionCard>
          </Grid.Col>

          <Grid.Col span={{ base: 12, lg: 5 }}>
            <Stack gap="md">
              <SectionCard
                title="Responsável"
                icon={<IconBriefcase size={16} />}
              >
                {project.publisher ? (
                  <Group gap="sm" wrap="nowrap">
                    <UserAvatar
                      name={project.publisher.user.name}
                      image={project.publisher.user.image}
                      size={44}
                    />
                    <Stack gap={4} miw={0}>
                      <Group gap="xs">
                        <UserLink
                          id={project.publisher.user.id}
                          size="sm"
                          fw={600}
                        >
                          {project.publisher.user.name}
                        </UserLink>
                        {project.publisher.trustedAt && (
                          <TrustedBadge size="sm" />
                        )}
                        {project.publisher.user.shadowBannedAt && (
                          <HiddenBadge size="sm" />
                        )}
                      </Group>
                      <Text size="xs" c="dimmed" truncate>
                        {project.publisher.user.email}
                      </Text>
                    </Stack>
                  </Group>
                ) : (
                  <Text size="sm" c="dimmed">
                    Sem autor associado.
                  </Text>
                )}
              </SectionCard>

              <ProjectBadgesCard
                projectId={projectId}
                badges={project.badges}
                queryKey={queryKey}
              />

              <SectionCard title="Histórico" icon={<IconHistory size={16} />}>
                <AuditHistory entries={project.history} />
              </SectionCard>
            </Stack>
          </Grid.Col>
        </Grid>

        <SectionCard
          title="Comentários deste projeto"
          icon={<IconMessage size={16} />}
          flush
        >
          <CommentsTable projectId={projectId} />
        </SectionCard>
      </Stack>

      <ReasonModal
        opened={rejectOpened}
        onClose={rejectModal.close}
        onConfirm={(reason) => reject.mutate(reason)}
        title="Rejeitar projeto"
        description="O projeto volta para o autor com este motivo."
        confirmLabel="Rejeitar"
        danger
        visibleToTarget
        loading={reject.isPending}
      />

      <ReasonModal
        opened={unpublishOpened}
        onClose={unpublishModal.close}
        onConfirm={(reason) => unpublish.mutate(reason)}
        title="Despublicar projeto"
        description="Volta a rascunho e sai do site. O autor pode corrigir e publicar de novo."
        confirmLabel="Despublicar"
        danger
        loading={unpublish.isPending}
      />

      <ReasonModal
        opened={hideOpened}
        onClose={hideModal.close}
        onConfirm={(reason) => hide.mutate(reason)}
        title="Ocultar projeto"
        description="Deixa de aparecer no site e no ranking. O autor continua a vê-lo e é informado deste motivo. As contagens de votos não mudam."
        confirmLabel="Ocultar"
        danger
        visibleToTarget
        loading={hide.isPending}
      />
    </>
  );
}

function DetailSkeleton() {
  return (
    <Stack gap="md">
      <Group gap="md">
        <Skeleton h={56} w={56} radius="lg" />
        <Stack gap={8}>
          <Skeleton h={22} w={240} />
          <Skeleton h={14} w={160} />
        </Stack>
      </Group>
      <Skeleton h={52} radius="lg" />
      <Grid>
        <Grid.Col span={{ base: 12, lg: 7 }}>
          <Skeleton h={420} radius="lg" />
        </Grid.Col>
        <Grid.Col span={{ base: 12, lg: 5 }}>
          <Stack gap="md">
            <Skeleton h={120} radius="lg" />
            <Skeleton h={200} radius="lg" />
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
