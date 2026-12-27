import { component$, useSignal, useTask$ } from "@qwik.dev/core";
import { Link, useLocation } from "@qwik.dev/router";

export const Menu = component$(() => {
  const dialog = useSignal<HTMLDialogElement>();
  const loc = useLocation();
  const section = loc.url.pathname.split("/")[1];

  useTask$(({ track }) => {
    track(() => loc.url.href);
    dialog.value?.close();
  });

  return (
    <>
      <button
        class="rounded-sm px-2 py-2 hover:bg-indigo-800"
        onClick$={() => dialog.value?.showModal()}
      >
        MENU
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="menu-title"
        class="menu m-0 h-full max-h-none w-64 bg-white p-0 text-slate-900 shadow-lg backdrop:bg-black/50 dark:bg-indigo-950 dark:text-white"
        onClick$={(event, element) => {
          if (event.target === element) {
            element.close();
          }
        }}
      >
        <div class="flex h-full flex-col overflow-y-auto p-4">
          <div class="flex items-center pt-2 pb-4 pl-1">
            <button
              class="mr-4 flex h-8 w-8 items-center justify-center p-2 hover:bg-indigo-100 dark:hover:bg-indigo-800"
              aria-label="Close menu"
              onClick$={() => dialog.value?.close()}
            >
              <span class="font-mono" aria-hidden="true">
                x
              </span>
            </button>
            <span id="menu-title">Menu</span>
          </div>
          <ul class="flex-1">
            <li class="menu-item">
              <Link
                class="ml-1 block"
                href="/dashboard"
                aria-current={section === "dashboard" ? "page" : undefined}
                onClick$={() => dialog.value?.close()}
              >
                Dashboard
              </Link>
            </li>
            <li class="menu-item">
              <Link
                class="ml-1 block"
                href="/frameworks"
                aria-current={section === "frameworks" ? "page" : undefined}
                onClick$={() => dialog.value?.close()}
              >
                Frameworks
              </Link>
            </li>
            <li class="menu-item">
              <span class="ml-1 block">Movies</span>
            </li>
            <li class="menu-item">
              <span class="ml-1 block">People</span>
            </li>
          </ul>
        </div>
      </dialog>
    </>
  );
});
