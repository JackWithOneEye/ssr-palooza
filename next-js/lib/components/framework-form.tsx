"use client";

import type { FormState } from "@/app/frameworks/actions";
import Button, { buttonClass } from "@/lib/components/ui/button";
import DeleteButton from "@/lib/components/delete-button";
import WorkflowLink from "@/lib/workflow/workflow-link";
import { useActionState } from "react";

type FrameworkFormProps = {
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  values: FormState["values"];
  cancelHref: string;
  /** The item being edited, which gets a DELETE button. */
  edited?: { id: number; name: string };
};

const field =
  "p-1 outline-hidden border-solid border rounded-md border-black dark:border-white dark:bg-slate-800 dark:hover:bg-slate-700 dark:focus:bg-slate-700";

export default function FrameworkForm({ action, values, cancelHref, edited }: FrameworkFormProps) {
  const [state, formAction, pending] = useActionState(action, { values });

  return (
    <form action={formAction} className="flex flex-col h-full">
      <div className="flex flex-col flex-1 gap-6 px-4 overflow-auto">
        <div className="flex flex-col justify-between gap-2">
          <label htmlFor="framework-name" className="font-semibold">
            Name
          </label>
          <input
            id="framework-name"
            className={field}
            name="name"
            type="text"
            autoComplete="off"
            required
            defaultValue={state.values.name}
          />
        </div>
        <div className="flex flex-col justify-between gap-2">
          <label htmlFor="framework-description" className="font-semibold">
            Description
          </label>
          <textarea
            id="framework-description"
            name="description"
            className={`resize-none ${field}`}
            required
            rows={4}
            defaultValue={state.values.description}
          />
        </div>
        <div className="flex flex-row items-center gap-4 text-xl">
          <input
            id="framework-is-poop"
            name="isPoop"
            className="w-8 h-8 cursor-pointer"
            type="checkbox"
            defaultChecked={state.values.isPoop}
          />
          <label htmlFor="framework-is-poop" className="font-semibold">
            &#x1F4A9;?
          </label>
        </div>
        {state.error && (
          <p role="alert" className="text-red-700 dark:text-red-400">
            {state.error}
          </p>
        )}
      </div>
      <div className="flex justify-end p-4">
        {edited && (
          <div className="flex-1">
            <DeleteButton {...edited} open disabled={pending} />
          </div>
        )}
        <div className="flex gap-4">
          <WorkflowLink href={cancelHref} className={buttonClass("secondary")}>
            CANCEL
          </WorkflowLink>
          <Button variant="primary" type="submit" disabled={pending}>
            SAVE
          </Button>
        </div>
      </div>
    </form>
  );
}
