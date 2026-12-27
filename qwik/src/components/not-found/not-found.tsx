import { component$ } from "@qwik.dev/core";
import { Link, useLocation } from "@qwik.dev/router";
import { Breadcrumbs } from "../breadcrumbs/breadcrumbs";
import { buttonClass } from "../button/button";
import { Card } from "../card/card";
import { PanelHeader } from "../panel-header/panel-header";
import { WorkflowPanel } from "../workflow-panel/workflow-panel";

export const NotFound = component$(() => {
  const loc = useLocation();
  return (
    <>
      <Breadcrumbs current="Not found" />
      <WorkflowPanel>
        <Card label="Not found">
          <PanelHeader q:slot="header" last>
            Not found
          </PanelHeader>
          <p class="px-4">Framework not found</p>
          <div class="flex justify-end" q:slot="footer">
            <Link
              class={buttonClass("secondary")}
              href={`/frameworks${loc.url.search}`}
            >
              BACK
            </Link>
          </div>
        </Card>
      </WorkflowPanel>
    </>
  );
});
