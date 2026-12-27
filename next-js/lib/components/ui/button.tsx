import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "warning";

export type ButtonProps = ComponentProps<"button"> & {
  children: React.ReactNode;
  variant: Variant;
  small?: boolean;
};

const styles: Record<Variant, string> = {
  ["primary"]: "bg-sky-700 text-white hover:bg-sky-800",
  ["secondary"]:
    "border border-sky-700 text-sky-700 hover:text-sky-800 hover:border-sky-800 dark:border-sky-500 dark:text-sky-400 dark:hover:text-sky-300 dark:hover:border-sky-400",
  ["warning"]:
    "border border-red-700 text-red-700 hover:border-red-800 hover:text-red-800 dark:border-red-400 dark:text-red-400 dark:hover:border-red-500 dark:hover:text-red-500",
};

/** The classes of a button, also used for links that look like buttons. */
export function buttonClass(variant: Variant, small = false) {
  return (
    styles[variant] +
    (small ? " px-2 py-1 text-sm" : " px-4 py-2") +
    " inline-block rounded-xs disabled:opacity-50 disabled:pointer-events-none"
  );
}

export default function Button({
  children,
  className,
  variant,
  small,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`${buttonClass(variant, small)} ${className ?? ""}`}
      type={type}
      {...rest}
    >
      {children}
    </button>
  );
}
