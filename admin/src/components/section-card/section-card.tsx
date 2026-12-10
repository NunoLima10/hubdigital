import { Card, Group, Text, ThemeIcon, Title } from "@mantine/core";
import { ReactNode } from "react";

type SectionCardProps = {
  title: string;
  icon?: ReactNode;
  /** Right side of the header: a count, a button. */
  action?: ReactNode;
  description?: ReactNode;
  /** Let the body run edge to edge — for tables. */
  flush?: boolean;
  children: ReactNode;
};

/** A titled card: the building block of the detail pages and settings. */
export function SectionCard({
  title,
  icon,
  action,
  description,
  flush,
  children,
}: SectionCardProps) {
  return (
    <Card withBorder padding={0} style={{ overflow: "hidden" }}>
      <Card.Section
        withBorder
        inheritPadding
        px="lg"
        py="sm"
        m={0}
        style={{ borderTop: 0 }}
      >
        <Group justify="space-between" wrap="nowrap" gap="sm" mih={32}>
          <Group gap="xs" wrap="nowrap">
            {icon && (
              <ThemeIcon variant="light" color="gray" size="md" radius="md">
                {icon}
              </ThemeIcon>
            )}
            <div>
              <Title order={5}>{title}</Title>
              {description && (
                <Text size="xs" c="dimmed">
                  {description}
                </Text>
              )}
            </div>
          </Group>
          {action}
        </Group>
      </Card.Section>
      <div style={flush ? undefined : { padding: "var(--mantine-spacing-lg)" }}>
        {children}
      </div>
    </Card>
  );
}
