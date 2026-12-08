import { Card, Group } from "@mantine/core";
import { ReactNode } from "react";

/** The search box and selects above a list, in one bordered strip. */
export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <Card withBorder padding="sm" mb="md">
      <Group gap="sm" wrap="wrap">
        {children}
      </Group>
    </Card>
  );
}
