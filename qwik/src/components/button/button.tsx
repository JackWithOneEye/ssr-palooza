import { Slot, component$, type PropsOf } from "@qwik.dev/core";

export type Variant = "primary" | "secondary" | "warning";

export const buttonClass = (variant: Variant, small = false) => ({
  "bg-blue-600 text-white hover:bg-blue-700": variant === "primary",
  "border border-blue-600 text-blue-700 hover:border-blue-800 hover:text-blue-800 dark:border-blue-400 dark:text-blue-300 dark:hover:border-blue-300 dark:hover:text-blue-200":
    variant === "secondary",
  "border border-rose-600 text-rose-700 hover:border-rose-800 hover:text-rose-800 dark:border-rose-400 dark:text-rose-300 dark:hover:border-rose-300 dark:hover:text-rose-200":
    variant === "warning",
  "px-4 py-2": !small,
  "px-2 py-1 text-sm": small,
  "inline-block rounded-xs disabled:pointer-events-none disabled:opacity-50": true,
});

export type ButtonProps = PropsOf<"button"> & {
  variant: Variant;
  small?: boolean;
};

export const Button = component$<ButtonProps>(({ variant, small, ...rest }) => {
  return (
    <button class={buttonClass(variant, small)} {...rest}>
      <Slot />
    </button>
  );
});
