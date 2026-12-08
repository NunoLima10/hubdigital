import { Card, Group, Stack, Text, ThemeIcon } from "@mantine/core";
import { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  color?: string;
  footer?: ReactNode;
};

export function StatCard({
  label,
  value,
  icon,
  color = "gray",
  footer,
}: StatCardProps) {
  return (
    <Card withBorder padding="lg" h="100%">
      <Stack gap="xs">
        <Group justify="space-between" wrap="nowrap" align="flex-start">
          <Text size="sm" c="dimmed" fw={500}>
            {label}
          </Text>
          {icon && (
            <ThemeIcon variant="light" color={color} size="md" radius="md">
              {icon}
            </ThemeIcon>
          )}
        </Group>
        <Text fz={28} fw={600} lh={1} className="tabular">
          {value}
        </Text>
        {footer}
      </Stack>
    </Card>
  );
}
