import { saveFramework } from "../actions";
import FrameworkForm from "@/lib/components/framework-form";
import Card from "@/lib/components/ui/card";
import PanelHeader from "@/lib/components/ui/panel-header";
import { toSearch, type SearchParams } from "@/lib/query";

export default async function NewFrameworkPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const search = toSearch(await searchParams);
  return (
    <Card label="New Framework">
      <Card.Header>
        <PanelHeader>New Framework</PanelHeader>
      </Card.Header>
      <Card.Body>
        <FrameworkForm
          action={saveFramework.bind(null, null, search)}
          values={{ name: "", description: "", isPoop: false }}
          cancelHref="/frameworks"
        />
      </Card.Body>
    </Card>
  );
}
