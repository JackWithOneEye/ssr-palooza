import { component$ } from "@qwik.dev/core";
import { Form, Link, routeAction$, useLocation } from "@qwik.dev/router";
import { Button, buttonClass } from "~/components/button/button";
import { Breadcrumbs } from "~/components/breadcrumbs/breadcrumbs";
import { Card } from "~/components/card/card";
import { FrameworkForm } from "~/components/framework-form/framework-form";
import { PanelHeader } from "~/components/panel-header/panel-header";
import { WorkflowPanel } from "~/components/workflow-panel/workflow-panel";
import database from "~/lib/db";
import { blankMessage, listSearch, parseForm } from "~/lib/params";
import { useFrameworks } from "../layout";

export const useCreateFramework = routeAction$(
  async (data, { url, redirect, fail }) => {
    const { form, framework } = parseForm(data);
    if (!framework) {
      return fail(422, { message: blankMessage, form });
    }
    const created = await database.createFramework(framework);
    throw redirect(303, `/frameworks/${created.id}${listSearch(url)}`);
  },
  { invalidate: [useFrameworks] },
);

export default component$(() => {
  const action = useCreateFramework();
  const loc = useLocation();

  return (
    <>
      <Breadcrumbs current="New Framework" />
      <WorkflowPanel>
        <Card label="New Framework">
          <PanelHeader q:slot="header" last>
            New Framework
          </PanelHeader>
          <Form class="contents" action={action}>
            <FrameworkForm
              framework={action.value?.form}
              error={action.value?.message}
            >
              <div class="flex gap-4" q:slot="footerActions">
                <Link
                  class={buttonClass("secondary")}
                  href={`/frameworks${loc.url.search}`}
                >
                  CANCEL
                </Link>
                <Button variant="primary" disabled={action.isRunning}>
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
