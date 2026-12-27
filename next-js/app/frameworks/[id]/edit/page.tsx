import { saveFramework } from "../../actions";
import Card from "@/lib/components/ui/card";
import PanelHeader from "@/lib/components/ui/panel-header";
import FrameworkForm from "@/lib/components/framework-form";
import { getFramework } from "@/lib/db";
import { parseId, toSearch, type SearchParams } from "@/lib/query";
import { notFound } from "next/navigation";

export default async function EditFrameworkPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const id = parseId((await params).id);
  const framework = id && (await getFramework(id));
  if (!framework) notFound();

  return (
    <Card label="Edit Framework">
      <Card.Header>
        <PanelHeader>{framework.name}</PanelHeader>
      </Card.Header>
      <Card.Body>
        <FrameworkForm
          key={framework.id}
          action={saveFramework.bind(null, framework.id, toSearch(await searchParams))}
          values={{ name: framework.name, description: framework.description, isPoop: framework.isPoop }}
          cancelHref={`/frameworks/${framework.id}`}
          edited={{ id: framework.id, name: framework.name }}
        />
      </Card.Body>
    </Card>
  );
}
