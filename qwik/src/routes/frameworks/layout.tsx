import {
  component$,
  Slot,
  useContext,
  useContextProvider,
  useSignal,
  useTask$,
} from "@qwik.dev/core";
import {
  Link,
  routeAction$,
  routeLoader$,
  useLocation,
  useNavigate,
} from "@qwik.dev/router";
import { Button, buttonClass } from "~/components/button/button";
import { Card } from "~/components/card/card";
import { FrameworkListItem } from "~/components/framework-list-item/framework-list-item";
import { PanelHeader } from "~/components/panel-header/panel-header";
import { WorkflowPanel } from "~/components/workflow-panel/workflow-panel";
import database, { type Framework } from "~/lib/db";
import { DeletingContext } from "~/lib/deleting";
import { filterParams, parseId, parseQuery } from "~/lib/params";

export const useFrameworks = routeLoader$(
  ({ query }) => database.getFrameworks(parseQuery(query)),
  { search: filterParams },
);

export const useDeleteFramework = routeAction$(
  async (data) => {
    const id = parseId(String(data.id));
    if (id) {
      await database.deleteFramework(id);
    }
  },
  { invalidate: [useFrameworks] },
);

export default component$(() => {
  const loc = useLocation();
  const frameworks = useFrameworks();
  const deleting = useSignal<Framework>();
  useContextProvider(DeletingContext, deleting);

  const search = loc.url.search;
  const openId = parseId(loc.params.id);
  const filtering = loc.url.pathname.startsWith("/frameworks/filter");
  const count = frameworks.value.length;

  return (
    <>
      <div class="relative flex flex-1 gap-x-4 gap-y-4 overflow-auto p-4 pt-18">
        <WorkflowPanel>
          <Card label="Frameworks">
            <PanelHeader
              q:slot="header"
              last={
                !("id" in loc.params) &&
                !/\/(new|filter)$/.test(loc.url.pathname)
              }
            >
              Frameworks
            </PanelHeader>
            <div class="flex flex-1 justify-end gap-4" q:slot="header">
              <Link
                class={buttonClass("secondary")}
                href={
                  filtering
                    ? `/frameworks${search}`
                    : `/frameworks/filter${search}`
                }
                aria-label="Filter"
              >
                F
              </Link>
              <Link
                class={buttonClass("primary")}
                href={`/frameworks/new${search}`}
              >
                ADD
              </Link>
            </div>
            <div class="flex h-full flex-col">
              <div class="static flex-1 overflow-auto border-t border-solid border-indigo-100 dark:border-indigo-50">
                {frameworks.value.map((framework) => (
                  <FrameworkListItem
                    key={framework.id}
                    framework={framework}
                    selected={framework.id === openId}
                  />
                ))}
              </div>
            </div>
            <span q:slot="footer">
              {count} {count === 1 ? "framework" : "frameworks"} loaded
            </span>
          </Card>
        </WorkflowPanel>
        <Slot />
      </div>
      <DeleteDialog />
    </>
  );
});

const DeleteDialog = component$(() => {
  const deleting = useContext(DeletingContext);
  const dialog = useSignal<HTMLDialogElement>();
  const action = useDeleteFramework();
  const loc = useLocation();
  const nav = useNavigate();

  useTask$(({ track }) => {
    if (track(deleting)) {
      dialog.value?.showModal();
    } else {
      dialog.value?.close();
    }
  });

  return (
    <dialog
      ref={dialog}
      aria-labelledby="delete-title"
      class="m-auto bg-transparent p-0 text-slate-900 backdrop:bg-black/50 dark:text-white"
      onClose$={() => (deleting.value = undefined)}
      onClick$={(event, element) => {
        if (event.target === element) {
          element.close();
        }
      }}
    >
      <div class="flex min-h-[250px] min-w-[500px] flex-col rounded-lg bg-white p-4 dark:bg-indigo-950">
        <h2
          id="delete-title"
          class="mb-2 w-fit border-b-4 border-indigo-600 pb-1 text-2xl font-bold tracking-tight dark:border-indigo-400"
        >
          Delete framework?
        </h2>
        <p class="flex-1 py-4">
          Delete <strong>{deleting.value?.name}</strong>?
        </p>
        <div class="flex justify-end gap-4">
          <Button
            variant="warning"
            disabled={action.isRunning}
            onClick$={async () => {
              const id = deleting.value?.id;
              await action.submit({ id });
              deleting.value = undefined;
              if (id === parseId(loc.params.id)) {
                await nav(`/frameworks${loc.url.search}`);
              }
            }}
          >
            Delete
          </Button>
          <Button
            variant="primary"
            autofocus
            disabled={action.isRunning}
            onClick$={() => (deleting.value = undefined)}
          >
            Cancel
          </Button>
        </div>
      </div>
    </dialog>
  );
});
