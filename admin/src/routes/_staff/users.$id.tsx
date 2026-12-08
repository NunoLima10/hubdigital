import { fetchUser, hideUser, unhideUser } from "@/api/admin";
import { AuditHistory } from "@/components/audit-history/audit-history";
import { EmptyState } from "@/components/empty-state/empty-state";
import { ProjectAvatar, UserAvatar } from "@/components/entity-avatar/entity-avatar";
import { PageHeader } from "@/components/page-header/page-header";
import { ReasonModal } from "@/components/reason-modal/reason-modal";
import { SectionCard } from "@/components/section-card/section-card";
import { StatCard } from "@/components/stat-card/stat-card";
import {
  BannedBadge,
  HiddenBadge,
  ProjectStatusBadge,
  TrustedBadge,
} from "@/components/status-badge/status-badge";
import { UserBadgesCard } from "@/modules/badges/user-badges-card";
import { CommentsTable } from "@/modules/comments/components/comments-table/comments-table";
import { relativeTime } from "@/utils/relative-time";
import {
  Alert,
  Anchor,
  Badge,
  Button,
  Grid,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconArrowBigUp,
  IconBan,
  IconBriefcase,
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconHistory,
  IconMessage,
  IconRocket,
  IconShield,
  IconUser,
} from "@tabler/icons-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import classes from "@/app/list-row.module.css";

export const Route = createFileRoute("/_staff/users/$id")({
  component: RouteComponent,
});

function RouteComponent() {
  const { id } = Route.useParams();
  const queryKey = ["admin", "user", id];

  const [hideOpened, hideModal] = useDisclosure(false);

  const { data: user, isPending } = useQuery({
    queryKey,
    queryFn: () => fetchUser(id),
  });

  const meta = {
    invalidatesQuery: queryKey,
    errorMessage: "A ação não pôde ser concluída.",
  };

  const hide = useMutation({
    mutationFn: (reason: string) => hideUser(id, reason),
    meta: { ...meta, successMessage: "Conta ocultada. O utilizador é informado." },
    onSuccess: hideModal.close,
  });

  const unhide = useMutation({
    mutationFn: () => unhideUser(id),
    meta: { ...meta, successMessage: "Conta novamente visível." },
  });

  if (isPending || !user) {
    return (
      <Stack gap="md">
        <Group gap="md">
          <Skeleton h={56} w={56} circle />
          <Stack gap={8}>
            <Skeleton h={22} w={220} />
            <Skeleton h={14} w={180} />
          </Stack>
        </Group>
        <SimpleGrid cols={3}>
          <Skeleton h={100} radius="lg" />
          <Skeleton h={100} radius="lg" />
          <Skeleton h={100} radius="lg" />
        </SimpleGrid>
        <Skeleton h={260} radius="lg" />
      </Stack>
    );
  }

  const counters = [
    {
      label: "Projetos",
      value: user.projectCount,
      icon: <IconRocket size={18} />,
    },
    {
      label: "Comentários",
      value: user.commentCount,
      icon: <IconMessage size={18} />,
    },
    {
      label: "Votos dados",
      value: user.upvoteCount,
      icon: <IconArrowBigUp size={18} />,
    },
  ];

  return (
    <>
      <PageHeader
        back={{ to: "/users", label: "Todos os utilizadores" }}
        leading={<UserAvatar name={user.name} image={user.image} size={56} />}
        title={user.name}
        description={
          <Group gap="xs">
            <Badge
              variant="light"
              color={user.role === "admin" ? "primary" : "gray"}
              leftSection={
                user.role === "admin" ? (
                  <IconShield size={12} />
                ) : (
                  <IconUser size={12} />
                )
              }
            >
              {user.role === "admin" ? "Admin" : "Utilizador"}
            </Badge>
            {user.shadowBannedAt && <HiddenBadge />}
            {user.banned && <BannedBadge />}
            {user.publisher?.trustedAt && <TrustedBadge />}
            <Text span size="sm" c="dimmed">
              {user.email}
              {user.handle && ` · @${user.handle}`}
            </Text>
          </Group>
        }
        action={
          user.shadowBannedAt ? (
            <Button
              variant="default"
              leftSection={<IconEye size={16} />}
              loading={unhide.isPending}
              onClick={() => unhide.mutate()}
            >
              Reexpor conta
            </Button>
          ) : (
            <Button
              variant="light"
              color="orange"
              leftSection={<IconEyeOff size={16} />}
              onClick={hideModal.open}
            >
              Ocultar conta
            </Button>
          )
        }
      />

      <Stack gap="md">
        {user.shadowBannedAt && (
          <Alert
            color="orange"
            variant="light"
            title="Conta ocultada"
            icon={<IconEyeOff size={18} />}
          >
            <Text size="sm">
              Oculta desde {relativeTime(user.shadowBannedAt)}. Continua a ver o
              próprio conteúdo e sabe o motivo: «{user.shadowBanReason}». As
              contagens de votos não foram alteradas.
            </Text>
          </Alert>
        )}

        {user.banned && (
          <Alert
            color="red"
            variant="light"
            title="Conta banida"
            icon={<IconBan size={18} />}
          >
            <Text size="sm">
              {user.banReason ?? "Sem motivo registado."} O acesso está
              bloqueado — o banimento é gerido pelo Better Auth.
            </Text>
          </Alert>
        )}

        <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="md">
          {counters.map((counter) => (
            <StatCard
              key={counter.label}
              label={counter.label}
              value={counter.value}
              icon={counter.icon}
            />
          ))}
        </SimpleGrid>

        <Grid>
          <Grid.Col span={{ base: 12, lg: 7 }}>
            <SectionCard
              title="Projetos"
              icon={<IconRocket size={16} />}
              flush
              action={
                user.projects.length > 0 && (
                  <Badge variant="default" className="tabular">
                    {user.projects.length}
                  </Badge>
                )
              }
            >
              {user.projects.length === 0 ? (
                <EmptyState
                  compact
                  icon={<IconRocket size={20} />}
                  title="Sem projetos"
                  description="Ainda não submeteu nenhum projeto."
                />
              ) : (
                <div>
                  {user.projects.map((project) => (
                    <Link
                      key={project.id}
                      to="/projects/$id"
                      params={{ id: String(project.id) }}
                      className={classes.row}
                    >
                      <Group gap="sm" wrap="nowrap" miw={0}>
                        <ProjectAvatar
                          name={project.name}
                          logoUrl={null}
                          size={32}
                        />
                        <Text size="sm" fw={500} truncate>
                          {project.name}
                        </Text>
                      </Group>
                      <Group gap={4} wrap="nowrap">
                        <ProjectStatusBadge status={project.status} size="sm" />
                        {project.shadowBannedAt && <HiddenBadge size="sm" />}
                      </Group>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
          </Grid.Col>

          <Grid.Col span={{ base: 12, lg: 5 }}>
            <Stack gap="md">
              {user.publisher && (
                <SectionCard
                  title="Perfil do responsável"
                  icon={<IconBriefcase size={16} />}
                >
                  <Stack gap="xs">
                    <Text size="sm">
                      {user.publisher.bio || (
                        <Text span c="dimmed" size="sm">
                          Sem biografia.
                        </Text>
                      )}
                    </Text>
                    {user.publisher.websiteUrl && (
                      <Anchor
                        href={user.publisher.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="xs"
                      >
                        <Group gap={4} component="span">
                          {user.publisher.websiteUrl}
                          <IconExternalLink size={12} />
                        </Group>
                      </Anchor>
                    )}
                  </Stack>
                </SectionCard>
              )}

              <UserBadgesCard
                userId={id}
                badges={user.badges}
                queryKey={queryKey}
              />

              <SectionCard title="Histórico" icon={<IconHistory size={16} />}>
                <AuditHistory entries={user.history} />
              </SectionCard>
            </Stack>
          </Grid.Col>
        </Grid>

        <SectionCard
          title="Comentários desta conta"
          icon={<IconMessage size={16} />}
          flush
        >
          <CommentsTable userId={id} />
        </SectionCard>
      </Stack>

      <ReasonModal
        opened={hideOpened}
        onClose={hideModal.close}
        onConfirm={(reason) => hide.mutate(reason)}
        title="Ocultar conta"
        description="Os projetos e comentários desta conta deixam de aparecer para toda a gente — exceto para ela própria, que continua a vê-los e é informada deste motivo. As contagens de votos ficam como estão."
        confirmLabel="Ocultar"
        danger
        visibleToTarget
        loading={hide.isPending}
      />
    </>
  );
}
