import { Anchor, Group, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { ReactNode } from "react";

type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  /** A tabler icon, shown in a tinted tile next to the title. */
  icon?: ReactNode;
  /** Replaces the icon tile — e.g. a project logo or a user avatar. */
  leading?: ReactNode;
  /** Small link above the title, back to the list this page came from. */
  back?: { to: LinkProps["to"]; label: string };
};

export function PageHeader({
  title,
  description,
  action,
  icon,
  leading,
  back,
}: PageHeaderProps) {
  return (
    <Stack gap="xs" mb="xl">
      {back && (
        <Anchor
          component={Link}
          to={back.to}
          size="sm"
          c="dimmed"
          underline="never"
          w="fit-content"
        >
          <Group gap={4}>
            <IconArrowLeft size={14} />
            {back.label}
          </Group>
        </Anchor>
      )}
      <Group justify="space-between" align="center" wrap="wrap" gap="md">
        <Group gap="md" wrap="nowrap" align="center" miw={0}>
          {leading ??
            (icon && (
              <ThemeIcon variant="light" size={44} radius="md">
                {icon}
              </ThemeIcon>
            ))}
          <Stack gap={2} miw={0}>
            <Title order={2} lineClamp={1}>
              {title}
            </Title>
            {description && (
              <Text size="sm" c="dimmed" component="div">
                {description}
              </Text>
            )}
          </Stack>
        </Group>
        {action}
      </Group>
    </Stack>
  );
}
