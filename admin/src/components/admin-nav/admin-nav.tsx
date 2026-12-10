import { fetchStats } from "@/api/admin";
import { Stack, Text } from "@mantine/core";
import {
  IconClipboardCheck,
  IconFlag,
  IconGitPullRequest,
  IconHistory,
  IconLayoutDashboard,
  IconMessage,
  IconRocket,
  IconSettings,
  IconTags,
  IconUsers,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { ReactNode } from "react";
import { NavLink } from "../nav-link/nav-link";

const ICON = { size: 18, stroke: 1.75 };

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap={2}>
      <Text
        size="xs"
        fw={600}
        c="dimmed"
        tt="uppercase"
        lts={0.6}
        px="sm"
        pb={6}
      >
        {label}
      </Text>
      {children}
    </Stack>
  );
}

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  // Same query as the overview page, so the counters cost nothing extra there.
  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: fetchStats,
  });

  const link = { onNavigate };

  return (
    <Stack gap="lg">
      <Section label="Moderação">
        <NavLink
          {...link}
          to="/"
          title="Visão geral"
          icon={<IconLayoutDashboard {...ICON} />}
        />
        <NavLink
          {...link}
          to="/queue"
          title="Fila de revisão"
          icon={<IconClipboardCheck {...ICON} />}
          count={stats?.queue.pending}
          countColor="yellow"
        />
        <NavLink
          {...link}
          to="/community-review"
          title="Anúncios e alterações"
          icon={<IconGitPullRequest {...ICON} />}
        />
        <NavLink
          {...link}
          to="/projects"
          title="Projetos"
          icon={<IconRocket {...ICON} />}
        />
        <NavLink
          {...link}
          to="/comments"
          title="Comentários"
          icon={<IconMessage {...ICON} />}
        />
        <NavLink
          {...link}
          to="/reports"
          title="Relatórios"
          icon={<IconFlag {...ICON} />}
          count={stats?.openReports}
          countColor="red"
        />
      </Section>

      <Section label="Plataforma">
        <NavLink
          {...link}
          to="/users"
          title="Utilizadores"
          icon={<IconUsers {...ICON} />}
        />
        <NavLink
          {...link}
          to="/categories"
          title="Categorias"
          icon={<IconTags {...ICON} />}
        />
        <NavLink
          {...link}
          to="/audit"
          title="Auditoria"
          icon={<IconHistory {...ICON} />}
        />
        <NavLink
          {...link}
          to="/settings"
          title="Definições"
          icon={<IconSettings {...ICON} />}
        />
      </Section>
    </Stack>
  );
}
