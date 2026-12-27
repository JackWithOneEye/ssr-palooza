import { component$ } from "@qwik.dev/core";
import {
  DocumentHeadTags,
  Link,
  RouterOutlet,
  ServiceWorkerRegister,
  useQwikRouter,
} from "@qwik.dev/router";
import { Menu } from "./components/menu/menu";

import "./global.css";

export default component$(() => {
  useQwikRouter();

  return (
    <>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light dark" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="manifest" href="/manifest.json" />
        <DocumentHeadTags />
      </head>
      <body
        lang="en"
        class="bg-indigo-50 font-sans text-slate-900 dark:bg-neutral-950 dark:text-white"
      >
        <div class="flex h-screen flex-col">
          <nav class="flex items-center bg-indigo-700 px-1 py-2 text-white shadow-sm dark:bg-indigo-950">
            <div class="basis-1/3">
              <Menu />
            </div>
            <div class="flex basis-1/3 justify-center">
              <Link class="mx-2 text-2xl font-bold tracking-tight" href="/">
                LISTS!
              </Link>
            </div>
          </nav>
          <RouterOutlet />
        </div>
        <ServiceWorkerRegister />
      </body>
    </>
  );
});
