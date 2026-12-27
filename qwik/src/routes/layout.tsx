import { component$, Slot } from "@qwik.dev/core";
import type { DocumentHead } from "@qwik.dev/router";

export default component$(() => {
  return <Slot />;
});

export const head: DocumentHead = {
  title: "LISTS!",
  meta: [{ name: "description", content: "just lists" }],
};
