import { component$ } from "@qwik.dev/core";
import { Link } from "@qwik.dev/router";
import { buttonClass } from "~/components/button/button";

export default component$(() => {
  return (
    <div class="flex flex-1 flex-col items-center justify-center gap-4 p-4">
      <h1 class="text-2xl font-bold tracking-tight">Not found</h1>
      <Link class={buttonClass("secondary")} href="/dashboard">
        Dashboard
      </Link>
    </div>
  );
});
