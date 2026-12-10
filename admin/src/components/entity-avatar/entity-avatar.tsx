import { Avatar, AvatarProps } from "@mantine/core";
import { IconRocket } from "@tabler/icons-react";

/** A project's logo, or a neutral tile with its initials when there is none. */
export function ProjectAvatar({
  name,
  logoUrl,
  size = 36,
  ...props
}: { name: string; logoUrl: string | null } & AvatarProps) {
  return (
    <Avatar
      src={logoUrl}
      alt={name}
      name={name}
      color="initials"
      size={size}
      radius="md"
      {...props}
    >
      {name ? undefined : <IconRocket size={18} />}
    </Avatar>
  );
}

/** A person's profile picture, or their initials. */
export function UserAvatar({
  name,
  image,
  size = 32,
  ...props
}: { name: string; image: string | null } & AvatarProps) {
  return (
    <Avatar
      src={image}
      alt={name}
      name={name}
      color="initials"
      size={size}
      radius="xl"
      {...props}
    />
  );
}
