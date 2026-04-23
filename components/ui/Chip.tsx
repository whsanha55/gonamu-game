import type { HTMLAttributes } from "react";

export type ChipVariant = "default" | "live" | "on";

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  mono?: boolean;
}

export function Chip({ variant = "default", mono, className, ...rest }: ChipProps) {
  const classes = [
    "chip",
    variant !== "default" && variant,
    mono && "mono",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <span className={classes} {...rest} />;
}

export interface DotProps extends HTMLAttributes<HTMLSpanElement> {
  pulse?: boolean;
}

export function Dot({ pulse, className, ...rest }: DotProps) {
  const classes = ["dot", pulse && "pulse", className].filter(Boolean).join(" ");
  return <span className={classes} {...rest} />;
}
