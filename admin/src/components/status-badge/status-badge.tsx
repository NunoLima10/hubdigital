import type {
  AdminCommentState,
  ModerationTarget,
  ProjectStatus,
} from "@hubdigital/shared";
import { targetTypeLabels } from "@/utils/target-type";
import { Badge, BadgeProps } from "@mantine/core";
import {
  IconBan,
  IconBriefcase,
  IconCircleCheck,
  IconClock,
  IconEye,
  IconEyeOff,
  IconFlag,
  IconMessage,
  IconPencil,
  IconRocket,
  IconSettings,
  IconShieldCheck,
  IconTrash,
  IconUser,
  IconX,
  type Icon,
} from "@tabler/icons-react";

type Meta = { label: string; color: string; icon: Icon };

const projectStatus: Record<ProjectStatus, Meta> = {
  draft: { label: "Rascunho", color: "gray", icon: IconPencil },
  pending: { label: "Em revisão", color: "yellow", icon: IconClock },
  published: { label: "Publicado", color: "teal", icon: IconCircleCheck },
  rejected: { label: "Rejeitado", color: "red", icon: IconX },
};

const commentState: Record<AdminCommentState, Meta> = {
  visible: { label: "Visível", color: "teal", icon: IconEye },
  hidden: { label: "Ocultado", color: "orange", icon: IconEyeOff },
  deleted: { label: "Removido", color: "red", icon: IconTrash },
};


const targetTypeIcons: Record<ModerationTarget, Icon> = {
  project: IconRocket,
  user: IconUser,
  comment: IconMessage,
  publisher: IconBriefcase,
  setting: IconSettings,
  report: IconFlag,
};

function iconFor(icon: Icon, size: BadgeProps["size"]) {
  const Component = icon;
  return <Component size={size === "xs" ? 10 : 12} stroke={2} />;
}

export function ProjectStatusBadge({
  status,
  ...props
}: { status: ProjectStatus } & BadgeProps) {
  const meta = projectStatus[status];

  return (
    <Badge
      color={meta.color}
      variant="light"
      leftSection={iconFor(meta.icon, props.size)}
      {...props}
    >
      {meta.label}
    </Badge>
  );
}

export function CommentStateBadge({
  state,
  ...props
}: { state: AdminCommentState } & BadgeProps) {
  const meta = commentState[state];

  return (
    <Badge
      color={meta.color}
      variant="light"
      leftSection={iconFor(meta.icon, props.size)}
      {...props}
    >
      {meta.label}
    </Badge>
  );
}

/** What an audit entry or a report points at. */
export function TargetTypeBadge({
  type,
  ...props
}: { type: string } & BadgeProps) {
  const icon = targetTypeIcons[type as ModerationTarget];

  return (
    <Badge
      color="gray"
      variant="light"
      leftSection={icon ? iconFor(icon, props.size) : undefined}
      {...props}
    >
      {targetTypeLabels[type] ?? type}
    </Badge>
  );
}

/**
 * "Ocultado", never "shadow ban": the person it is applied to is told, so the
 * word in the interface has to be the honest one.
 */
export function HiddenBadge(props: BadgeProps) {
  return (
    <Badge
      color="orange"
      variant="light"
      leftSection={iconFor(IconEyeOff, props.size)}
      {...props}
    >
      Ocultado
    </Badge>
  );
}

export function BannedBadge(props: BadgeProps) {
  return (
    <Badge
      color="red"
      variant="filled"
      leftSection={iconFor(IconBan, props.size)}
      {...props}
    >
      Banido
    </Badge>
  );
}

export function TrustedBadge(props: BadgeProps) {
  return (
    <Badge
      color="blue"
      variant="light"
      leftSection={iconFor(IconShieldCheck, props.size)}
      {...props}
    >
      Confiança
    </Badge>
  );
}
