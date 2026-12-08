import { fetchStats } from "@/api/admin";
import { PageHeader } from "@/components/page-header/page-header";
import { StatCard } from "@/components/stat-card/stat-card";
import { relativeTime } from "@/utils/relative-time";
import {
  Alert,
  Badge,
  Card,
  Group,
  Progress,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconArrowBigUp,
  IconArrowRight,
  IconArrowDownRight,
  IconArrowUpRight,
  IconBriefcase,
  IconCircleCheck,
  IconClipboardCheck,
  IconEyeOff,
  IconFlag,
  IconLayoutDashboard,
  IconMessage,
  IconRocket,
  IconSend,
  IconUserPlus,
  IconUsers,
  IconWorldUpload,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ReactNode } from "react";
import classes from "@/app/dashboard.module.css";

export const Route = createFileRoute("/_staff/")({
  component: RouteComponent,
});

type Metric = {
  label: string;
  last: number;
  previous: number;
  icon: ReactNode;
};

const ICON = { size: 18, stroke: 1.75 };

function Delta({ last, previous }: { last: number; previous: number }) {
  const diff = last - previous;

  if (diff === 0) {
    return (
      <Text size="xs" c="dimmed">
        sem alteração
      </Text>
    );
  }

  const up = diff > 0;

  return (
    <Group gap={6}>
      <Badge
        size="sm"
        color={up ? "teal" : "red"}
        leftSection={
          up ? <IconArrowUpRight size={12} /> : <IconArrowDownRight size={12} />
        }
        className="tabular"
      >
        {up ? "+" : ""}
        {diff}
      </Badge>
      <Text size="xs" c="dimmed">
        vs. 7 dias antes
      </Text>
    </Group>
  );
}

function AttentionTile({
  icon,
  label,
  hint,
  value,
  to,
  color,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  value: number;
  to: string;
  color: string;
}) {
  const active = value > 0;

  return (
    <Card
      withBorder
      padding="lg"
      component={Link}
      to={to}
      className={classes.tile}
      data-active={active || undefined}
      style={{ "--tile-color": `var(--mantine-color-${color}-6)` }}
    >
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <ThemeIcon
          variant="light"
          color={active ? color : "gray"}
          size={42}
          radius="md"
        >
          {icon}
        </ThemeIcon>
        <IconArrowRight size={16} className={classes.arrow} />
      </Group>
      <Text fz={32} fw={600} lh={1} mt="md" className="tabular">
        {value}
      </Text>
      <Text size="sm" fw={500} mt={6}>
        {label}
      </Text>
      <Text size="xs" c="dimmed" mt={2}>
        {hint}
      </Text>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <Stack gap="xl">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} h={156} radius="lg" />
        ))}
      </SimpleGrid>
      <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} spacing="md">
        {[0, 1, 2, 3, 4].map((key) => (
          <Skeleton key={key} h={118} radius="lg" />
        ))}
      </SimpleGrid>
    </Stack>
  );
}

function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <Group gap="xs" align="baseline">
      <Title order={4}>{children}</Title>
      {hint && (
        <Text size="sm" c="dimmed">
          {hint}
        </Text>
      )}
    </Group>
  );
}

function RouteComponent() {
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: fetchStats,
  });

  const header = (
    <PageHeader
      icon={<IconLayoutDashboard size={22} />}
      title="Visão geral"
      description="Atividade dos últimos 7 dias, comparada com os 7 anteriores."
    />
  );

  if (isPending) {
    return (
      <>
        {header}
        <DashboardSkeleton />
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        {header}
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertTriangle size={18} />}
          title="Erro"
        >
          Não foi possível carregar as métricas.
        </Alert>
      </>
    );
  }

  const metrics: Metric[] = [
    {
      label: "Registos",
      last: data.last7.signups,
      previous: data.previous7.signups,
      icon: <IconUserPlus {...ICON} />,
    },
    {
      label: "Submissões",
      last: data.last7.submissions,
      previous: data.previous7.submissions,
      icon: <IconSend {...ICON} />,
    },
    {
      label: "Publicações",
      last: data.last7.publishes,
      previous: data.previous7.publishes,
      icon: <IconWorldUpload {...ICON} />,
    },
    {
      label: "Comentários",
      last: data.last7.comments,
      previous: data.previous7.comments,
      icon: <IconMessage {...ICON} />,
    },
    {
      label: "Votos",
      last: data.last7.upvotes,
      previous: data.previous7.upvotes,
      icon: <IconArrowBigUp {...ICON} />,
    },
  ];

  const publishedShare =
    data.totals.projects > 0
      ? Math.round((data.totals.published / data.totals.projects) * 100)
      : 0;

  return (
    <>
      {header}

      <Stack gap="xl">
        <Stack gap="sm">
          <SectionTitle>Precisa de atenção</SectionTitle>
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            <AttentionTile
              icon={<IconClipboardCheck size={22} />}
              label="Na fila de revisão"
              hint={
                data.queue.oldestQueuedAt
                  ? `Mais antigo ${relativeTime(data.queue.oldestQueuedAt)}`
                  : "Nada à espera de revisão"
              }
              value={data.queue.pending}
              to="/queue"
              color="yellow"
            />
            <AttentionTile
              icon={<IconFlag size={22} />}
              label="Relatórios por resolver"
              hint={
                data.openReports > 0
                  ? "Denúncias submetidas no site"
                  : "Sem denúncias abertas"
              }
              value={data.openReports}
              to="/reports"
              color="red"
            />
            <AttentionTile
              icon={<IconEyeOff size={22} />}
              label="Projetos e contas ocultados"
              hint={`${data.hiddenProjects} projeto(s) · ${data.hiddenUsers} conta(s)`}
              value={data.hiddenProjects + data.hiddenUsers}
              to="/projects"
              color="orange"
            />
          </SimpleGrid>
        </Stack>

        <Stack gap="sm">
          <SectionTitle hint="vs. os 7 dias anteriores">Últimos 7 dias</SectionTitle>
          <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} spacing="md">
            {metrics.map((metric) => (
              <StatCard
                key={metric.label}
                label={metric.label}
                value={metric.last}
                icon={metric.icon}
                color="primary"
                footer={<Delta last={metric.last} previous={metric.previous} />}
              />
            ))}
          </SimpleGrid>
        </Stack>

        <Stack gap="sm">
          <SectionTitle>Totais</SectionTitle>
          <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
            <StatCard
              label="Utilizadores"
              value={data.totals.users}
              icon={<IconUsers {...ICON} />}
            />
            <StatCard
              label="Responsáveis"
              value={data.totals.publishers}
              icon={<IconBriefcase {...ICON} />}
            />
            <StatCard
              label="Projetos"
              value={data.totals.projects}
              icon={<IconRocket {...ICON} />}
            />
            <StatCard
              label="Publicados"
              value={data.totals.published}
              icon={<IconCircleCheck {...ICON} />}
              color="teal"
              footer={
                <Stack gap={4}>
                  <Progress value={publishedShare} color="teal" size="sm" />
                  <Text size="xs" c="dimmed">
                    {publishedShare}% dos projetos
                  </Text>
                </Stack>
              }
            />
          </SimpleGrid>
        </Stack>
      </Stack>
    </>
  );
}
