import { approveProject, fetchProjects, rejectProject } from "@/api/admin";
import { EmptyState } from "@/components/empty-state/empty-state";
import { ProjectAvatar } from "@/components/entity-avatar/entity-avatar";
import { PageHeader } from "@/components/page-header/page-header";
import { ReasonModal } from "@/components/reason-modal/reason-modal";
import { ProjectReviewPanel } from "@/modules/queue/components/project-review-panel/project-review-panel";
import { relativeTime } from "@/utils/relative-time";
import type { AdminProject } from "@hubdigital/shared";
import {
  Badge,
  Button,
  Card,
  Group,
  Kbd,
  ScrollArea,
  Skeleton,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure, useHotkeys } from "@mantine/hooks";
import {
  IconCheck,
  IconClipboardCheck,
  IconClock,
  IconInbox,
  IconKeyboard,
  IconX,
} from "@tabler/icons-react";
import classes from "@/app/list-row.module.css";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/_staff/queue")({
  component: RouteComponent,
});

const QUEUE_KEY = ["admin", "projects", "pending"];
const EMPTY_QUEUE: AdminProject[] = [];

function RouteComponent() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rejectOpened, rejectModal] = useDisclosure(false);

  const { data, isPending } = useQuery({
    queryKey: QUEUE_KEY,
    queryFn: () =>
      fetchProjects({ status: "pending", sort: "queued", limit: 100 }),
  });

  const queue = data?.data ?? EMPTY_QUEUE;

  // Keep a selection alive across refetches, but never point at something the
  // last approval removed from the list.
  useEffect(() => {
    if (queue.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!queue.some((project) => project.id === selectedId)) {
      setSelectedId(queue[0].id);
    }
  }, [queue, selectedId]);

  const selected = queue.find((project) => project.id === selectedId) ?? null;
  const index = queue.findIndex((project) => project.id === selectedId);

  const approve = useMutation({
    mutationFn: (id: number) => approveProject(id),
    meta: {
      invalidatesQuery: QUEUE_KEY,
      successMessage: "Projeto aprovado e publicado.",
      errorMessage: "Não foi possível aprovar o projeto.",
    },
  });

  const reject = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      rejectProject(id, reason),
    meta: {
      invalidatesQuery: QUEUE_KEY,
      successMessage: "Projeto rejeitado. O autor vê o motivo no painel dele.",
      errorMessage: "Não foi possível rejeitar o projeto.",
    },
    onSuccess: rejectModal.close,
  });

  function move(delta: number) {
    if (queue.length === 0) return;
    const next = Math.min(Math.max(index + delta, 0), queue.length - 1);
    setSelectedId(queue[next].id);
  }

  // A queue is a repetitive surface; the shortcuts are what make it fast.
  useHotkeys([
    ["j", () => move(1)],
    ["k", () => move(-1)],
    ["a", () => selected && approve.mutate(selected.id)],
    ["r", () => selected && rejectModal.open()],
  ]);

  const header = (
    <PageHeader
      icon={<IconClipboardCheck size={22} />}
      title="Fila de revisão"
      description="Ordenada pelo tempo de espera — o mais antigo primeiro."
      action={
        <Group gap={6} c="dimmed" visibleFrom="md">
          <IconKeyboard size={16} />
          <Text size="xs" c="dimmed">
            <Kbd size="xs">j</Kbd> <Kbd size="xs">k</Kbd> navegar ·{" "}
            <Kbd size="xs">a</Kbd> aprovar · <Kbd size="xs">r</Kbd> rejeitar
          </Text>
        </Group>
      }
    />
  );

  if (isPending) {
    return (
      <>
        {header}
        <Group align="flex-start" gap="lg" wrap="nowrap">
          <Skeleton w={320} h={360} radius="lg" />
          <Skeleton h={480} radius="lg" style={{ flex: 1 }} />
        </Group>
      </>
    );
  }

  return (
    <>
      {header}

      {queue.length === 0 ? (
        <Card withBorder padding="xl">
          <EmptyState
            icon={<IconInbox size={28} />}
            title="Nada à espera"
            description="Quando a revisão estiver ativa, as publicações aparecem aqui antes de irem para o site."
          />
        </Card>
      ) : (
        <Group align="flex-start" gap="lg" wrap="nowrap">
          <Card
            withBorder
            padding={0}
            w={340}
            style={{ flexShrink: 0, overflow: "hidden" }}
          >
            <Group
              justify="space-between"
              px="lg"
              py="sm"
              style={{
                borderBottom: "1px solid var(--mantine-color-default-border)",
              }}
            >
              <Text size="sm" fw={600}>
                À espera
              </Text>
              <Badge color="yellow" className="tabular">
                {queue.length}
              </Badge>
            </Group>
            <ScrollArea.Autosize mah="calc(100vh - 260px)">
              {queue.map((project) => (
                <QueueRow
                  key={project.id}
                  project={project}
                  active={project.id === selectedId}
                  onSelect={() => setSelectedId(project.id)}
                />
              ))}
            </ScrollArea.Autosize>
          </Card>

          {selected && (
            <Card withBorder padding={0} style={{ flex: 1, overflow: "hidden" }}>
              <Stack gap={0}>
                <Group
                  justify="space-between"
                  gap="xs"
                  px="lg"
                  py="sm"
                  style={{
                    borderBottom:
                      "1px solid var(--mantine-color-default-border)",
                  }}
                >
                  <Text size="sm" c="dimmed" className="tabular">
                    {index + 1} de {queue.length}
                  </Text>
                  <Group gap="xs">
                    <Button
                      variant="light"
                      color="red"
                      leftSection={<IconX size={16} />}
                      onClick={rejectModal.open}
                    >
                      Rejeitar
                    </Button>
                    <Button
                      leftSection={<IconCheck size={16} />}
                      loading={approve.isPending}
                      onClick={() => approve.mutate(selected.id)}
                    >
                      Aprovar
                    </Button>
                  </Group>
                </Group>

                <ScrollArea.Autosize mah="calc(100vh - 250px)">
                  <div style={{ padding: "var(--mantine-spacing-lg)" }}>
                    <ProjectReviewPanel project={selected} />
                  </div>
                </ScrollArea.Autosize>
              </Stack>
            </Card>
          )}
        </Group>
      )}

      <ReasonModal
        opened={rejectOpened}
        onClose={rejectModal.close}
        onConfirm={(reason) =>
          selected && reject.mutate({ id: selected.id, reason })
        }
        title={`Rejeitar «${selected?.name ?? ""}»`}
        description="O projeto volta para o autor com este motivo. Ele pode corrigir e reenviar."
        confirmLabel="Rejeitar"
        danger
        visibleToTarget
        loading={reject.isPending}
      />
    </>
  );
}

function QueueRow({
  project,
  active,
  onSelect,
}: {
  project: AdminProject;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <UnstyledButton
      onClick={onSelect}
      className={classes.row}
      data-active={active || undefined}
      style={{ alignItems: "flex-start" }}
    >
      <Group gap="sm" wrap="nowrap" align="flex-start" miw={0} style={{ flex: 1 }}>
        <ProjectAvatar name={project.name} logoUrl={project.logoUrl} size={36} />
        <Stack gap={2} miw={0} style={{ flex: 1 }}>
          <Group justify="space-between" wrap="nowrap" gap="xs">
            <Text size="sm" fw={600} lineClamp={1}>
              {project.name}
            </Text>
            {project.queuedAt && (
              <Badge
                size="xs"
                color="yellow"
                leftSection={<IconClock size={10} />}
                style={{ flexShrink: 0 }}
              >
                {relativeTime(project.queuedAt)}
              </Badge>
            )}
          </Group>
          <Text size="xs" c="dimmed" lineClamp={2}>
            {project.shortDescription}
          </Text>
          <Text size="xs" c="dimmed" fw={500}>
            {project.publisher?.user.name}
          </Text>
        </Stack>
      </Group>
    </UnstyledButton>
  );
}
