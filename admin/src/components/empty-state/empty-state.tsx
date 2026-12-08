import { Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { ReactNode } from "react";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Compact version for inside tables and side cards. */
  compact?: boolean;
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact,
}: EmptyStateProps) {
  return (
    <Stack
      align="center"
      gap="xs"
      py={compact ? "lg" : "xxxl"}
      px="md"
      ta="center"
    >
      <ThemeIcon
        variant="light"
        color="gray"
        size={compact ? 40 : 56}
        radius="xl"
      >
        {icon}
      </ThemeIcon>
      <Title order={compact ? 6 : 5} mt={4}>
        {title}
      </Title>
      {description && (
        <Text size="sm" c="dimmed" maw={420}>
          {description}
        </Text>
      )}
      {action}
    </Stack>
  );
}
