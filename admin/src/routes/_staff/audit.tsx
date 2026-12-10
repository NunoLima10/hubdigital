import { fetchAudit, type AuditQuery } from "@/api/admin";
import { actionLabel } from "@/components/audit-history/audit-history";
import { EmptyState } from "@/components/empty-state/empty-state";
import { UserAvatar } from "@/components/entity-avatar/entity-avatar";
import { FilterBar } from "@/components/filter-bar/filter-bar";
import { PageHeader } from "@/components/page-header/page-header";
import { TargetTypeBadge } from "@/components/status-badge/status-badge";
import { targetTypeLabels } from "@/utils/target-type";
import { relativeTime } from "@/utils/relative-time";
import {
  moderationActionValues,
  moderationTargetValues,
} from "@hubdigital/shared";
import {
  Badge,
  Card,
  Code,
  Group,
  Loader,
  Pagination,
  Select,
  Table,
  Text,
} from "@mantine/core";
import {
  IconCalendar,
  IconFilter,
  IconHistory,
  IconTarget,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/_staff/audit")({
  component: RouteComponent,
});

const PAGE_SIZE = 25;

const rangeOptions = [
  { value: "7", label: "Últimos 7 dias" },
  { value: "30", label: "Últimos 30 dias" },
  { value: "", label: "Desde sempre" },
];

/**
 * Rounded down to the hour, and memoised on `range` by the caller. Both matter:
 * a bound computed from `Date.now()` on every render changes the query key
 * every render, and React Query then refetches in a loop.
 */
function since(days: string) {
  if (!days) return undefined;

  const HOUR = 60 * 60 * 1000;
  const from = Date.now() - Number(days) * 24 * HOUR;

  return new Date(Math.floor(from / HOUR) * HOUR).toISOString();
}

function RouteComponent() {
  const [range, setRange] = useState("30");
  const [targetType, setTargetType] = useState("");
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);

  const from = useMemo(() => since(range), [range]);

  const query: AuditQuery = {
    from,
    targetType: (targetType || undefined) as AuditQuery["targetType"],
    action: action || undefined,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };

  const { data, isPending } = useQuery({
    queryKey: ["admin", "audit", query],
    queryFn: () => fetchAudit(query),
  });

  const total = data?.meta.total ?? 0;

  return (
    <>
      <PageHeader
        icon={<IconHistory size={22} />}
        title="Auditoria"
        description="Registo de todas as ações da equipa. Só de leitura — não existe forma de o alterar."
        action={
          <Badge size="lg" variant="default" className="tabular">
            {total} registo{total === 1 ? "" : "s"}
          </Badge>
        }
      />

      <FilterBar>
        <Select
          leftSection={<IconCalendar size={16} />}
          data={rangeOptions}
          value={range}
          onChange={(value) => {
            setRange(value ?? "");
            setPage(1);
          }}
          w={180}
          allowDeselect={false}
        />
        <Select
          data={[
            { value: "", label: "Todos os alvos" },
            ...moderationTargetValues.map((target) => ({
              value: target,
              label: targetTypeLabels[target] ?? target,
            })),
          ]}
          leftSection={<IconTarget size={16} />}
          value={targetType}
          onChange={(value) => {
            setTargetType(value ?? "");
            setPage(1);
          }}
          w={180}
          allowDeselect={false}
        />
        <Select
          searchable
          leftSection={<IconFilter size={16} />}
          data={[
            { value: "", label: "Todas as ações" },
            ...moderationActionValues.map((value) => ({
              value,
              label: actionLabel(value),
            })),
          ]}
          value={action}
          onChange={(value) => {
            setAction(value ?? "");
            setPage(1);
          }}
          w={260}
          allowDeselect={false}
        />
      </FilterBar>

      <Card withBorder padding={0} style={{ overflow: "hidden" }}>
        {isPending ? (
          <Group justify="center" p="xl">
            <Loader />
          </Group>
        ) : (
          <Table.ScrollContainer minWidth={720}>
            <Table verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Quando</Table.Th>
                  <Table.Th>Quem</Table.Th>
                  <Table.Th>Ação</Table.Th>
                  <Table.Th>Alvo</Table.Th>
                  <Table.Th>Motivo</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data?.data.map((entry) => (
                  <Table.Tr key={entry.id}>
                    <Table.Td>
                      <Text size="xs" c="dimmed">
                        {relativeTime(entry.createdAt)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs" wrap="nowrap">
                        <UserAvatar
                          name={entry.actor.name}
                          image={null}
                          size={24}
                        />
                        <Text size="sm">{entry.actor.name}</Text>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" fw={500}>
                        {actionLabel(entry.action)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={6} wrap="nowrap">
                        <TargetTypeBadge type={entry.targetType} />
                        <Code>{entry.targetId}</Code>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed" lineClamp={2}>
                        {entry.reason ?? "—"}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                ))}
                {data?.data.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={5}>
                      <EmptyState
                        compact
                        icon={<IconHistory size={20} />}
                        title="Sem registos"
                        description="Nenhuma ação neste período."
                      />
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Card>

      {total > PAGE_SIZE && (
        <Group justify="center" mt="md">
          <Pagination
            value={page}
            onChange={setPage}
            total={Math.ceil(total / PAGE_SIZE)}
          />
        </Group>
      )}
    </>
  );
}
