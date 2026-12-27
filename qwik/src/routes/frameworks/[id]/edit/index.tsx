import { component$, useContext } from "@qwik.dev/core";
import {
  Form,
  Link,
  routeAction$,
  routeLoader$,
  useLocation,
} from "@qwik.dev/router";
import { Button, buttonClass } from "~/components/button/button";
import { Breadcrumbs } from "~/components/breadcrumbs/breadcrumbs";
import { Card } from "~/components/card/card";
import { FrameworkForm } from "~/components/framework-form/framework-form";
import { NotFound } from "~/components/not-found/not-found";
import { PanelHeader } from "~/components/panel-header/panel-header";
import { WorkflowPanel } from "~/components/workflow-panel/workflow-panel";
import database, { findFramework } from "~/lib/db";
import { DeletingContext } from "~/lib/deleting";
import { blankMessage, listSearch, parseForm, parseId } from "~/lib/params";
import { useDeleteFramework, useFrameworks } from "../../layout";

export const useFramework = routeLoader$((event) => findFramework(event), {
  search: [],
});

export const useUpdateFramework = routeAction$(
  async (data, { params, url, redirect, fail }) => {
    const { form, framework } = parseForm(data);
    if (!framework) {
      return fail(422, { message: blankMessage, form });
    }
    const id = parseId(params.id);
    if (id) {
      await database.updateFramework(id, framework);
    }
    throw redirect(303, `/frameworks/${params.id}${listSearch(url)}`);
  },
  { invalidate: [useFrameworks] },
);

export default component$(() => {
  const loc = useLocation();
  const framework = useFramework().value;
  const updateAction = useUpdateFramework();
  const deleteAction = useDeleteFramework();
  const deleting = useContext(DeletingContext);
  if (!framework) {
    return <NotFound />;
  }
  const running = updateAction.isRunning || deleteAction.isRunning;
  return (
    <>
      <Breadcrumbs current="Edit Framework" />
      <WorkflowPanel>
        <Card label="Edit Framework">
          <PanelHeader q:slot="header" last>
            {framework.name}
          </PanelHeader>
          <Form class="contents" action={updateAction} key={framework.id}>
            <FrameworkForm
              framework={updateAction.value?.form ?? framework}
              error={updateAction.value?.message}
            >
              <div class="flex-1" q:slot="footerActions">
                <Button
                  type="button"
                  variant="warning"
                  disabled={running}
                  onClick$={() => (deleting.value = framework)}
                >
                  DELETE
                </Button>
              </div>
              <div class="flex gap-4" q:slot="footerActions">
                <Link
                  class={buttonClass("secondary")}
                  href={`/frameworks/${framework.id}${loc.url.search}`}
                >
                  CANCEL
                </Link>
                <Button variant="primary" disabled={running}>
                  SAVE
                </Button>
              </div>
            </FrameworkForm>
          </Form>
        </Card>
      </WorkflowPanel>
    </>
  );
});
