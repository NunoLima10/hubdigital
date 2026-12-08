import { Badge, Group, Text } from "@mantine/core";

/**
 * The geometric "H" mark from brand/logo-h.svg — the same drawing the public
 * site uses — in currentColor so it follows the text in light and dark mode.
 */
export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      viewBox="128 120 104 121"
      width={size}
      height={size}
      aria-hidden="true"
      fill="currentColor"
      style={{ flexShrink: 0, overflow: "visible" }}
    >
      <path d="M133 124 L156 133 Q159 134 159 137 L159 165 Q159 167 156 168 L133 178 Z" />
      <path d="M226 124 L204 133 Q201 134 201 137 L201 157 Q201 160 198 162 L136 186 Q133 187 133 191 L133 236 L155 227 Q159 226 159 222 L159 202 Q159 199 162 198 L223 175 Q227 173 227 170 L227 124 Z" />
      <path d="M227 182 L204 191 Q201 192 201 196 L201 222 Q201 225 204 227 L227 237 Z" />
    </svg>
  );
}

export function BrandLogo({ size = 22 }: { size?: number }) {
  return (
    <Group gap={10} wrap="nowrap">
      <LogoMark size={size} />
      <Text fw={600} fz="md" lts={-0.2} style={{ whiteSpace: "nowrap" }}>
        Hub Digital
      </Text>
      <Badge size="sm" color="primary" variant="light">
        Admin
      </Badge>
    </Group>
  );
}
