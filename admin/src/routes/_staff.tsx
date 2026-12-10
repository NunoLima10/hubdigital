import { AdminNav } from "@/components/admin-nav/admin-nav";
import { BrandLogo, LogoMark } from "@/components/brand-logo/brand-logo";
import { ToggleShemeButton } from "@/components/toggle-sheme-button/toggle-sheme-button";
import { authClient } from "@/lib/auth-client";
import { useStaffSession } from "@/lib/session";
import {
  AppShell,
  Avatar,
  Burger,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Menu,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconChevronDown,
  IconLogout,
  IconShieldLock,
} from "@tabler/icons-react";
import {
  createFileRoute,
  Navigate,
  Outlet,
  useNavigate,
} from "@tanstack/react-router";
import classes from "@/app/staff-shell.module.css";

export const Route = createFileRoute("/_staff")({
  component: StaffLayout,
});

function StaffLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const { session, role, isStaff, isPending, error } = useStaffSession();

  if (isPending) {
    return (
      <Center h="100vh">
        <Stack align="center" gap="md">
          <LogoMark size={32} />
          <Loader size="sm" />
        </Stack>
      </Center>
    );
  }

  if (error || !session) return <Navigate to="/login" replace />;

  // Convenience only. Every /v1/admin route enforces the same rule server-side;
  // this just avoids rendering a shell the API would reject on every request.
  if (!isStaff) return <NoAccess />;

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 260,
        breakpoint: "sm",
        collapsed: { mobile: !opened },
      }}
      padding={{ base: "md", md: "xl" }}
      classNames={{
        header: classes.header,
        navbar: classes.navbar,
        main: classes.main,
      }}
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <BrandLogo />
          </Group>
          <Group gap="xs" wrap="nowrap">
            <ToggleShemeButton />
            <AccountMenu
              name={session.user.name}
              email={session.user.email}
              image={session.user.image ?? null}
              role={role}
            />
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <AppShell.Section grow>
          <AdminNav onNavigate={close} />
        </AppShell.Section>
        <AppShell.Section>
          <Text size="xs" c="dimmed" px="sm">
            Área restrita à equipa do Hub Digital.
          </Text>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <div className={classes.content}>
          <Outlet />
        </div>
      </AppShell.Main>
    </AppShell>
  );
}

function AccountMenu({
  name,
  email,
  image,
  role,
}: {
  name: string;
  email: string;
  image: string | null;
  role: string | null;
}) {
  const navigate = useNavigate();

  return (
    <Menu position="bottom-end" width={240}>
      <Menu.Target>
        <UnstyledButton className={classes.account}>
          <Group gap="xs" wrap="nowrap">
            <Avatar
              src={image}
              name={name}
              color="initials"
              size={30}
              radius="xl"
            />
            <Text size="sm" fw={500} visibleFrom="xs" lineClamp={1} maw={160}>
              {name}
            </Text>
            <IconChevronDown size={14} color="var(--mantine-color-dimmed)" />
          </Group>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Group gap="sm" p="xs" wrap="nowrap">
          <Avatar src={image} name={name} color="initials" radius="xl" />
          <Stack gap={0} miw={0}>
            <Text size="sm" fw={600} truncate>
              {name}
            </Text>
            <Text size="xs" c="dimmed" truncate>
              {email}
            </Text>
            {role && (
              <Text size="xs" c="primary" fw={500} tt="capitalize">
                {role}
              </Text>
            )}
          </Stack>
        </Group>
        <Menu.Divider />
        <Menu.Item
          color="red"
          leftSection={<IconLogout size={16} />}
          onClick={async () => {
            await authClient.signOut();
            navigate({ to: "/login" });
          }}
        >
          Terminar sessão
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

function NoAccess() {
  const navigate = useNavigate();

  return (
    <Center h="100vh" p="md">
      <Card withBorder padding="xl" w={420} maw="100%" shadow="sm">
        <Stack gap="md" align="center" ta="center">
          <ThemeIcon variant="light" color="red" size={56} radius="xl">
            <IconShieldLock size={28} />
          </ThemeIcon>
          <Title order={4}>Sem permissão</Title>
          <Text size="sm" c="dimmed">
            Você não possui permissão para aceder a este recurso. Esta área é
            restrita à equipa do Hub Digital.
          </Text>
          <Button
            variant="default"
            leftSection={<IconLogout size={16} />}
            onClick={async () => {
              await authClient.signOut();
              navigate({ to: "/login" });
            }}
          >
            Terminar sessão
          </Button>
        </Stack>
      </Card>
    </Center>
  );
}
