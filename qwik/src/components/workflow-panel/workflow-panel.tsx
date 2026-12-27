import { Slot, component$ } from "@qwik.dev/core";

export const WorkflowPanel = component$(() => {
  return (
    <div class="contents">
      <Slot />
    </div>
  );
});
