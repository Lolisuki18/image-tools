import React from "react";

const variantStyles = {
  primary:
    "bg-primary text-white hover:bg-primary-dark shadow-sm active:scale-[0.98]",
  secondary:
    "bg-white text-slate-700 hover:bg-slate-50 ring-1 ring-inset ring-slate-200 active:scale-[0.98]",
  ghost:
    "text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-[0.98]",
  danger:
    "bg-red-50 text-red-600 hover:bg-red-100 active:scale-[0.98]",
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
