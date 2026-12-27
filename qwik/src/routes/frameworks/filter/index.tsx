import { component$ } from "@qwik.dev/core";
import { useLocation, useNavigate } from "@qwik.dev/router";
import { Button } from "~/components/button/button";
import { Breadcrumbs } from "~/components/breadcrumbs/breadcrumbs";
import { Card } from "~/components/card/card";
import { PanelHeader } from "~/components/panel-header/panel-header";
import { WorkflowPanel } from "~/components/workflow-panel/workflow-panel";
import { parseQuery } from "~/lib/params";

const field =
  "rounded-md border border-solid border-indigo-300 bg-white p-1 outline-hidden hover:bg-indigo-50 focus:border-indigo-600 focus:bg-indigo-50 dark:border-white dark:bg-indigo-900 dark:hover:bg-indigo-800 dark:focus:bg-indigo-800";

export default component$(() => {
  const loc = useLocation();
  const nav = useNavigate();
  const { orderBy, filter } = parseQuery(loc.url.searchParams);

  return (
    <>
      <Breadcrumbs current="Filter" />
      <WorkflowPanel>
        <Card label="Filter">
          <PanelHeader q:slot="header" last>
            Filter
          </PanelHeader>
          <form
            key={loc.url.search}
            id="filter"
            class="contents"
            action="/frameworks/filter"
            preventdefault:submit
            onSubmit$={(_, form) => {
              const query = new URLSearchParams();
              for (const [key, value] of new FormData(form)) {
                if (value !== "") {
                  query.set(key, String(value));
                }
              }
              const search = query.toString();
              return nav(`/frameworks/filter${search ? `?${search}` : ""}`);
            }}
          >
            <div class="flex h-full flex-col">
              <div class="flex flex-1 flex-col gap-6 overflow-auto px-4">
                <div class="flex flex-col justify-between gap-2">
                  <label for="orderBy" class="font-semibold">
                    Order by
                  </label>
                  <select id="orderBy" name="orderBy" class={field}>
                    <option value="id" selected={orderBy === "id"}>
                      ID
                    </option>
                    <option value="name" selected={orderBy === "name"}>
                      Name
                    </option>
                  </select>
                </div>
                <div class="flex flex-col justify-between gap-2">
                  <label for="name" class="font-semibold">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autocomplete="off"
                    class={field}
                    value={filter.name ?? ""}
                  />
                </div>
                <div class="flex flex-col justify-between gap-2">
                  <label for="description" class="font-semibold">
                    Description
                  </label>
                  <input
                    id="description"
                    name="description"
                    type="text"
                    autocomplete="off"
                    class={field}
                    value={filter.description ?? ""}
                  />
                </div>
                <div class="flex flex-col justify-between gap-2">
                  <label for="isPoop" class="font-semibold">
                    &#x1F4A9;?
                  </label>
                  <select id="isPoop" name="isPoop" class={field}>
                    <option value="" selected={filter.isPoop === undefined}>
                      -
                    </option>
                    <option value="true" selected={filter.isPoop === true}>
                      yes
                    </option>
                    <option value="false" selected={filter.isPoop === false}>
                      no
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </form>
          <div class="flex justify-end gap-4 p-4">
            <form
              action="/frameworks/filter"
              preventdefault:submit
              onSubmit$={() => nav("/frameworks/filter")}
            >
              <Button variant="secondary">RESET</Button>
            </form>
            <Button form="filter" variant="primary">
              SUBMIT
            </Button>
          </div>
        </Card>
      </WorkflowPanel>
    </>
  );
});
