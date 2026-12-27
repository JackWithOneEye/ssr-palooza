import { component$ } from "@qwik.dev/core";
import { Link, routeLoader$, useLocation } from "@qwik.dev/router";
import { buttonClass } from "~/components/button/button";
import { Breadcrumbs } from "~/components/breadcrumbs/breadcrumbs";
import { Card } from "~/components/card/card";
import { NotFound } from "~/components/not-found/not-found";
import { PanelHeader } from "~/components/panel-header/panel-header";
import { WorkflowPanel } from "~/components/workflow-panel/workflow-panel";
import { findFramework } from "~/lib/db";

export const useFramework = routeLoader$((event) => findFramework(event), {
  search: [],
});

export default component$(() => {
  const loc = useLocation();
  const framework = useFramework().value;
  if (!framework) {
    return <NotFound />;
  }
  const search = loc.url.search;
  return (
    <>
      <Breadcrumbs current="Framework" />
      <WorkflowPanel>
        <Card label="Framework">
          <PanelHeader q:slot="header" last>
            {framework.name}
          </PanelHeader>
          <div class="flex flex-1 justify-end" q:slot="header">
            <Link
              class={buttonClass("primary")}
              href={`/frameworks/${framework.id}/edit${search}`}
            >
              EDIT
            </Link>
          </div>
          <div class="flex h-full flex-col">
            <div class="flex flex-1 flex-col gap-6 overflow-auto px-4">
              <div class="flex flex-col justify-between gap-2">
                <div class="font-semibold">Name</div>
                <div class="rounded-md border border-solid border-indigo-200 p-1 dark:border-white">
                  {framework.name}
                </div>
              </div>
              <div class="flex flex-col justify-between gap-2">
                <div class="font-semibold">Description</div>
                <div class="h-26 overflow-auto rounded-md border border-solid border-indigo-200 p-1 whitespace-pre-line dark:border-white">
                  {framework.description}
                </div>
              </div>
              <div class="pointer-events-none flex flex-row items-center gap-4 text-xl">
                <input
                  id="isPoop"
                  class="h-8 w-8"
                  type="checkbox"
                  checked={framework.isPoop}
                  readOnly
                  tabIndex={-1}
                />
                <label for="isPoop" class="font-semibold">
                  &#x1F4A9;?
                </label>
              </div>
            </div>
          </div>
          <div class="flex justify-end" q:slot="footer">
            <Link
              class={buttonClass("secondary")}
              href={`/frameworks${search}`}
            >
              BACK
            </Link>
          </div>
        </Card>
      </WorkflowPanel>
    </>
  );
});
