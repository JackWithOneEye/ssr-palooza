import Card from "@/lib/components/ui/card";
import PanelHeader from "@/lib/components/ui/panel-header";
import { buttonClass } from "@/lib/components/ui/button";
import WorkflowLink from "@/lib/workflow/workflow-link";

export default function FrameworkNotFound() {
  return (
    <Card label="Not found">
      <Card.Header>
        <PanelHeader>Not found</PanelHeader>
      </Card.Header>
      <Card.Body>
        <p className="px-4">Framework not found</p>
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
