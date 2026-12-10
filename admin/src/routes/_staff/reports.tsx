import { fetchReports, resolveReports } from "@/api/admin";
import { EmptyState } from "@/components/empty-state/empty-state";
import { PageHeader } from "@/components/page-header/page-header";
import { TargetTypeBadge } from "@/components/status-badge/status-badge";
import { relativeTime } from "@/utils/relative-time";
import { reportReasonLabels, type ReportGroup } from "@hubdigital/shared";
import {
  Anchor,
  Badge,
  Button,
  Card,
  Group,
  SegmentedControl,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import {
  IconCheck,
  IconClock,
  IconFlag,
  IconFlagCheck,
  IconQuote,
  IconX,
} from "@tabler/icons-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/_staff/reports")({
  component: RouteComponent,
});

function RouteComponent() {
  const [status, setStatus] = useState("open");
  const queryKey = ["admin", "reports", status];

  const { data, isPending } = useQuery({
    queryKey,
    queryFn: () => fetchReports(status ? (status as never) : undefined),
  });

  const resolve = useMutation({
    mutationFn: ({
      group,
      outcome,
    }: {
      group: ReportGroup;
      outcome: "resolved" | "dismissed";
    }) => resolveReports(group.targetType, group.targetId, outcome),
    meta: {
      invalidatesQuery: queryKey,
      successMessage: "Relatórios fechados.",
      errorMessage: "Não foi possível fechar os relatórios.",
    },
  });

  return (
    <>
      <PageHeader
        icon={<IconFlag size={22} />}
        title="Relatórios"
        description="Agrupados por alvo: cinco denúncias sobre o mesmo comentário são uma coisa para ver, não cinco."
        action={
          <SegmentedControl
            value={status}
            onChange={setStatus}
            data={[
              { value: "open", label: "Por resolver" },
              { value: "resolved", label: "Resolvidos" },
              { value: "", label: "Todos" },
            ]}
          />
        }
      />

      {isPending ? (
        <Stack gap="sm">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} h={120} radius="lg" />
          ))}
        </Stack>
      ) : data && data.length > 0 ? (
        <Stack gap="sm">
          {data.map((group) => (
            <Card
              key={`${group.targetType}:${group.targetId}`}
              withBorder
              padding="lg"
              style={
                group.openCount > 0
                  ? { borderLeft: "3px solid var(--mantine-color-red-6)" }
                  : undefined
              }
            >
              <Group justify="space-between" align="flex-start" wrap="nowrap">
                <Group gap="md" align="flex-start" wrap="nowrap" miw={0}>
                  <ThemeIcon
                    variant="light"
                    color={group.openCount > 0 ? "red" : "gray"}
                    size={40}
                    radius="md"
                  >
                    {group.openCount > 0 ? (
                      <IconFlag size={20} />
                    ) : (
                      <IconFlagCheck size={20} />
                    )}
                  </ThemeIcon>
                  <Stack gap={8} miw={0}>
                    <Group gap="xs">
                      <TargetTypeBadge type={group.targetType} />
                      <Text size="sm" fw={600}>
                        {group.reportCount} relatório
                        {group.reportCount === 1 ? "" : "s"}
                      </Text>
                      {group.openCount > 0 && (
                        <Badge color="red" variant="light" size="sm">
                          {group.openCount} por resolver
                        </Badge>
                      )}
                    </Group>

                    <Group gap={4}>
                      {group.reasons.map((reason) => (
                        <Badge key={reason} size="sm" variant="default">
                          {reportReasonLabels[reason]}
                        </Badge>
                      ))}
                    </Group>

                    {group.targetLabel && (
                      <Text size="sm" lineClamp={2}>
                        {group.targetHref ? (
                          <Anchor
                            component={Link}
                            to={group.targetHref}
                            size="sm"
                            fw={500}
                          >
                            {group.targetLabel}
                          </Anchor>
                        ) : (
                          group.targetLabel
                        )}
                      </Text>
                    )}

                    {group.latestDetails && (
                      <Group gap={6} wrap="nowrap" align="flex-start" c="dimmed">
                        <IconQuote size={14} style={{ flexShrink: 0, marginTop: 3 }} />
                        <Text size="sm" c="dimmed" fs="italic">
                          {group.latestDetails}
                        </Text>
                      </Group>
                    )}

                    <Group gap={4} c="dimmed">
                      <IconClock size={12} />
                      <Text size="xs" c="dimmed">
                        Mais recente {relativeTime(group.latestAt)}
                      </Text>
                    </Group>
                  </Stack>
                </Group>

                {group.openCount > 0 && (
                  <Group gap="xs" wrap="nowrap">
                    <Button
                      size="xs"
                      variant="default"
                      leftSection={<IconX size={14} />}
                      loading={resolve.isPending}
                      onClick={() =>
                        resolve.mutate({ group, outcome: "dismissed" })
                      }
                    >
                      Descartar
                    </Button>
                    <Button
                      size="xs"
                      leftSection={<IconCheck size={14} />}
                      loading={resolve.isPending}
                      onClick={() =>
                        resolve.mutate({ group, outcome: "resolved" })
                      }
                    >
                      Resolver
                    </Button>
                  </Group>
                )}
              </Group>
            </Card>
          ))}
        </Stack>
      ) : (
        <Card withBorder padding="xl">
          <EmptyState
            icon={<IconFlagCheck size={28} />}
            title="Nada por resolver"
            description="As denúncias submetidas no site aparecem aqui."
          />
        </Card>
      )}
    </>
  );
}
