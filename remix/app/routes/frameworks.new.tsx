import { data, redirect, useLocation } from "react-router";
import database, { readFramework } from "lib/db.server";
import FrameworkForm from "lib/FrameworkForm";
import type { Route } from "./+types/frameworks.new";

export const handle = { breadcrumb: "New Framework" };

export async function action({ request, url }: Route.ActionArgs) {
  const values = readFramework(await request.formData());
  if (!values) return data({ error: "Name and description are required." }, { status: 400 });
  const framework = await database.createFramework(values);
  return redirect(`/frameworks/${framework.id}${url.search}`);
}

export default function NewFramework({ actionData }: Route.ComponentProps) {
  const { search } = useLocation();
  return (
    <FrameworkForm
      label="New Framework"
      title="New Framework"
      framework={{ name: "", description: "", isPoop: false }}
      error={actionData?.error}
      cancel={`/frameworks${search}`}
    />
  );
}
