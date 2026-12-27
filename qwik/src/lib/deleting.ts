import { createContextId, type Signal } from "@qwik.dev/core";
import type { Framework } from "./db";

/** The framework whose delete dialog is open. */
export const DeletingContext =
  createContextId<Signal<Framework | undefined>>("frameworks.deleting");
