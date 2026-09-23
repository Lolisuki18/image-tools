import React from "react";

const variantStyles = {
  default: "bg-slate-100 text-slate-600",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  info:    "bg-primary-light text-primary",
  danger:  "bg-red-50 text-red-600",
} as const;

type BadgeProps = React.ComponentProps<"span"> & {
  variant?: keyof typeof variantStyles;
};

export function Badge({ variant = "default", className = "", ...props }: BadgeProps) {
  const base =
    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium";

  return (
    <span
      className={`${base} ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}
