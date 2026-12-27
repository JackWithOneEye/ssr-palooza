import { getFramework } from "@/lib/db";
import { parseId } from "@/lib/query";

/** The label of the panel next to the list, for the breadcrumbs. */
export async function openPanel(path: string[]) {
  const [first, second] = path;
  if (path.length === 0) return undefined;
  if (path.length === 1 && first === "filter") return { label: "Filter" };
  if (path.length === 1 && first === "new") return { label: "New Framework" };
  const id = parseId(first);
  const edit = second === "edit";
  if (id && path.length <= 2 && (path.length === 1 || edit) && (await getFramework(id))) {
    return { label: edit ? "Edit Framework" : "Framework", id };
  }
  return { label: "Not found" };
}
