import { relativeTime } from "@/utils/relative-time";
import type { AuditEntryView } from "@hubdigital/shared";
import { Group, Stack, Text, Timeline } from "@mantine/core";
import { IconHistory } from "@tabler/icons-react";
import { UserAvatar } from "../entity-avatar/entity-avatar";

const actionLabels: Record<string, string> = {
  "project.approve": "Aprovou o projeto",
  "project.reject": "Rejeitou o projeto",
  "project.unpublish": "Despublicou o projeto",
  "project.restore": "Restaurou o projeto",
  "project.shadow_ban": "Ocultou o projeto",
  "project.unshadow_ban": "Reexpôs o projeto",
  "user.shadow_ban": "Ocultou a conta",
  "user.unshadow_ban": "Reexpôs a conta",
  "comment.hide": "Ocultou o comentário",
  "comment.unhide": "Reexpôs o comentário",
  "comment.delete": "Removeu o comentário",
  "publisher.trust": "Marcou como responsável de confiança",
  "publisher.untrust": "Retirou a marca de confiança",
  "setting.update": "Alterou definições",
  "report.resolve": "Resolveu relatórios",
  "user.badge_grant": "Atribuiu um distintivo",
  "user.badge_revoke": "Removeu um distintivo",
  "project.badge_grant": "Atribuiu uma conquista",
  "project.badge_revoke": "Removeu uma conquista",
};

export function actionLabel(action: string) {
  return actionLabels[action] ?? action;
}

function toneFor(action: string) {
  const verb = action.split(".")[1] ?? "";
  if (/^(approve|restore|unshadow_ban|unhide|trust|badge_grant)$/.test(verb))
    return "teal";
  if (/^(reject|delete|unpublish|badge_revoke|untrust)$/.test(verb)) return "red";
  if (/^(shadow_ban|hide)$/.test(verb)) return "orange";
  return "gray";
}

export function AuditHistory({ entries }: { entries: AuditEntryView[] }) {
  if (entries.length === 0) {
    return (
      <Group gap="xs" c="dimmed">
        <IconHistory size={16} />
        <Text size="sm" c="dimmed">
          Ainda não há ações registadas.
        </Text>
      </Group>
    );
  }

  return (
    <Timeline bulletSize={14} lineWidth={2}>
      {entries.map((entry) => (
        <Timeline.Item key={entry.id} color={toneFor(entry.action)}>
          <Stack gap={4}>
            <Text size="sm" fw={500} lh={1.3}>
              {actionLabel(entry.action)}
            </Text>
            {entry.reason && (
              <Text
                size="sm"
                c="dimmed"
                px="xs"
                py={4}
                style={{
                  borderLeft: "2px solid var(--mantine-color-default-border)",
                }}
              >
                {entry.reason}
              </Text>
            )}
            <Group gap={6}>
              <UserAvatar name={entry.actor.name} image={null} size={18} />
              <Text size="xs" c="dimmed">
                {entry.actor.name} · {relativeTime(entry.createdAt)}
              </Text>
            </Group>
          </Stack>
        </Timeline.Item>
      ))}
    </Timeline>
  );
}
