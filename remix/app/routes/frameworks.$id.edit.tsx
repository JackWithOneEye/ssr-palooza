import { data, redirect, useLocation } from "react-router";
import database, { readFramework } from "lib/db.server";
import FrameworkForm from "lib/FrameworkForm";
import { parseId } from "lib/id";
import NotFoundPanel from "lib/NotFoundPanel";
import type { Route } from "./+types/frameworks.$id.edit";

export const handle = { breadcrumb: "Edit Framework" };

export async function loader({ params }: Route.LoaderArgs) {
  const id = parseId(params.id);
  const framework = (id && (await database.getFramework(id))) || null;
  return data({ framework }, { status: framework ? 200 : 404 });
}

export async function action({ params, request, url }: Route.ActionArgs) {
  const values = readFramework(await request.formData());
  if (!values) return data({ error: "Name and description are required." }, { status: 400 });
  const id = parseId(params.id);
  const framework = id && (await database.updateFramework(id, values));
  // Without a row to update, the page is loaded again and shows "Not found".
  return redirect(framework ? `/frameworks/${framework.id}${url.search}` : `${url.pathname}${url.search}`);
}

export default function EditFramework({ loaderData: { framework }, actionData }: Route.ComponentProps) {
  const { search } = useLocation();
  if (!framework) return <NotFoundPanel />;
  return (
    <FrameworkForm
      key={framework.id}
      label="Edit Framework"
      title={framework.name}
      framework={framework}
      saved={framework}
      error={actionData?.error}
      cancel={`/frameworks/${framework.id}${search}`}
    />
  );
}
