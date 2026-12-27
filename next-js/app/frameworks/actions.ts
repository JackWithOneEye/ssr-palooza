"use server";

import * as database from "@/lib/db";
import { parseId } from "@/lib/query";
import type { Route } from "next";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type FormState = {
  error?: string;
  values: database.FrameworkInput;
};

const safeSearch = (search: string) => (search.startsWith("?") ? search : "");

/** Creates the item when `id` is null, or updates it, and opens its detail panel. */
export async function saveFramework(
  id: number | null,
  search: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    isPoop: formData.has("isPoop"),
  };
  if (!values.name || !values.description) {
    return {
      error: "Name and description are required.",
      values: {
        name: String(formData.get("name") ?? ""),
        description: String(formData.get("description") ?? ""),
        isPoop: values.isPoop,
      },
    };
  }
  if (id === null) {
    id = await database.createFramework(values);
  } else if (parseId(String(id))) {
    await database.updateFramework(id, values);
  }
  revalidatePath("/frameworks", "layout");
  redirect(`/frameworks/${id}${safeSearch(search)}` as Route);
}

/** Deletes the item, and closes its panel when `leave` is set. */
export async function deleteFramework(id: number, search: string, leave: boolean) {
  if (parseId(String(id))) await database.deleteFramework(id);
  if (leave) {
    revalidatePath("/frameworks", "layout");
    redirect(`/frameworks${safeSearch(search)}` as Route);
  }
  refresh();
}
