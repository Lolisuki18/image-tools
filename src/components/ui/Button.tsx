import React from "react";

const variantStyles = {
  primary:
    "bg-primary text-white hover:bg-primary-dark shadow-sm shadow-primary/20 active:scale-[0.98]",
  secondary:
    "bg-white text-slate-700 hover:bg-slate-50 ring-1 ring-inset ring-slate-200/90 dark:bg-slate-800/90 dark:text-slate-200 dark:ring-slate-700/80 dark:hover:bg-slate-700/90 dark:hover:text-white active:scale-[0.98]",
  ghost:
    "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-200 active:scale-[0.98]",
  danger:
    "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:ring-1 dark:ring-red-900/50 dark:hover:bg-red-900/40 active:scale-[0.98]",
} as const;

const sizeStyles = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2 text-sm gap-2",
  lg: "px-5 py-2.5 text-base gap-2",
} as const;

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: keyof typeof variantStyles;
  size?: keyof typeof sizeStyles;
};

const BASE =
  "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${BASE} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}
