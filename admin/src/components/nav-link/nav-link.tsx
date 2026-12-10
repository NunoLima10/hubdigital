import { Badge } from "@mantine/core";
import { Link, LinkProps } from "@tanstack/react-router";
import { ReactNode } from "react";
import classes from "./nav-link.module.css";

type NavLinkProps = {
  title: string;
  icon: ReactNode;
  to: LinkProps["to"];
  disabled?: boolean;
  /** Pending work behind this link; hidden when zero. */
  count?: number;
  countColor?: string;
  onNavigate?: () => void;
};

export function NavLink({
  title,
  icon,
  to,
  disabled,
  count,
  countColor = "primary",
  onNavigate,
}: NavLinkProps) {
  return (
    <Link
      to={to}
      className={classes.link}
      activeOptions={{ exact: to === "/" }}
      data-disabled={disabled || undefined}
      disabled={disabled}
      onClick={onNavigate}
    >
      <span className={classes.icon}>{icon}</span>
      <span className={classes.label}>{title}</span>
      {count !== undefined && count > 0 && (
        <Badge
          size="sm"
          variant="filled"
          color={countColor}
          radius="xl"
          className="tabular"
          px={6}
        >
          {count > 99 ? "99+" : count}
        </Badge>
      )}
    </Link>
  );
}
