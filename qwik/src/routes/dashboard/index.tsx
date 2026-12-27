import { component$ } from "@qwik.dev/core";
import { Link } from "@qwik.dev/router";

export default component$(() => {
  return (
    <div class="flex w-full flex-1 items-center justify-center gap-x-4 gap-y-4 overflow-auto p-4">
      <ul class="list-inside list-disc">
        <li class="border-l-4 border-transparent hover:bg-indigo-200 dark:hover:bg-indigo-700">
          <Link class="ml-1 cursor-pointer" href="/frameworks">
            Frameworks
          </Link>
        </li>
      </ul>
    </div>
  );
});
