import { Slot, component$ } from "@qwik.dev/core";

export interface PanelHeaderProps {
  /** The header of the last open panel is underlined. */
  last?: boolean;
}

export const PanelHeader = component$<PanelHeaderProps>(({ last }) => {
  return (
    <h2
      class={{
        "mb-2 border-b-4 pb-1 text-2xl font-bold tracking-tight text-indigo-950 transition-colors dark:text-white": true,
        "border-indigo-600 dark:border-indigo-400": last,
        "border-transparent": !last,
      }}
    >
      <Slot />
    </h2>
  );
});
