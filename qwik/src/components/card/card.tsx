import { Slot, component$, useStyles$ } from "@qwik.dev/core";

export interface CardProps {
  label: string;
}

export const Card = component$<CardProps>(({ label }) => {
  useStyles$(CSS);
  return (
    <section
      aria-label={label}
      class="flex w-full max-w-(--breakpoint-md) flex-1 flex-col rounded-lg border border-indigo-200 bg-white shadow-sm dark:border-indigo-900 dark:bg-indigo-950"
    >
      <header class="card-header flex items-center gap-4 p-4">
        <Slot name="header" />
      </header>

      <div class="flex flex-auto flex-col overflow-auto">
        <Slot />
      </div>
      <footer class="card-footer p-4">
        <Slot name="footer" />
      </footer>
    </section>
  );
});

export const CSS = `
.card-header:empty {
  display: none;
}

.card-footer:empty {
  display: none;
}
`;
