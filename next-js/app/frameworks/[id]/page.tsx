import Card from "@/lib/components/ui/card";
import PanelHeader from "@/lib/components/ui/panel-header";
import { buttonClass } from "@/lib/components/ui/button";
import WorkflowLink from "@/lib/workflow/workflow-link";
import { getFramework } from "@/lib/db";
import { parseId } from "@/lib/query";
import { notFound } from "next/navigation";

export default async function FrameworkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = parseId((await params).id);
  const framework = id && (await getFramework(id));
  if (!framework) notFound();

  return (
    <Card label="Framework">
      <Card.Header>
        <PanelHeader>{framework.name}</PanelHeader>
        <div className="flex-1 flex justify-end">
          <WorkflowLink href={`/frameworks/${framework.id}/edit`} className={buttonClass("primary")}>
            EDIT
          </WorkflowLink>
        </div>
      </Card.Header>
      <Card.Body>
        <div className="flex flex-col h-full">
          <div className="flex flex-col flex-1 gap-6 px-4 overflow-auto">
            <div className="flex flex-col justify-between gap-2">
              <div className="font-semibold">Name</div>
              <div className="p-1 border-solid border rounded-md border-black dark:border-white">
                {framework.name}
              </div>
            </div>
            <div className="flex flex-col justify-between gap-2">
              <div className="font-semibold">Description</div>
              <div className="p-1 h-26 overflow-auto whitespace-pre-line border-solid border rounded-md border-black dark:border-white">
                {framework.description}
              </div>
            </div>
            <div className="flex flex-row items-center gap-4 text-xl">
              <input
                id="framework-is-poop"
                className="w-8 h-8"
                type="checkbox"
                checked={framework.isPoop}
                disabled
              />
              <label htmlFor="framework-is-poop" className="font-semibold">
                &#x1F4A9;?
              </label>
            </div>
          </div>
        </div>
      </Card.Body>
      <Card.Footer>
        <div className="flex justify-end">
          <WorkflowLink href="/frameworks" className={buttonClass("secondary")}>
            BACK
          </WorkflowLink>
        </div>
      </Card.Footer>
    </Card>
  );
}
