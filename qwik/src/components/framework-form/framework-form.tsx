import { Slot, component$ } from "@qwik.dev/core";
import type { FrameworkInput } from "~/lib/db";

export interface FrameworkFormProps {
  framework?: FrameworkInput;
  error?: string;
}

const field =
  "rounded-md border border-solid border-indigo-300 bg-white p-1 outline-hidden hover:bg-indigo-50 focus:border-indigo-600 focus:bg-indigo-50 dark:border-white dark:bg-indigo-900 dark:hover:bg-indigo-800 dark:focus:bg-indigo-800";

export const FrameworkForm = component$<FrameworkFormProps>(
  ({ framework = { name: "", description: "", isPoop: false }, error }) => {
    return (
      <div class="flex h-full flex-col">
        <div class="flex flex-1 flex-col gap-6 overflow-auto px-4">
          <div class="flex flex-col justify-between gap-2">
            <label for="name" class="font-semibold">
              Name
            </label>
            <input
              id="name"
              class={field}
              name="name"
              type="text"
              autocomplete="off"
              value={framework.name}
              required
            />
          </div>
          <div class="flex flex-col justify-between gap-2">
            <label for="description" class="font-semibold">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              class={["resize-none", field]}
              value={framework.description}
              required
              rows={4}
            />
          </div>
          <div class="flex flex-row items-center gap-4 text-xl">
            <input
              id="isPoop"
              name="isPoop"
              class="h-8 w-8 cursor-pointer"
              type="checkbox"
              checked={framework.isPoop}
            />
            <label for="isPoop" class="font-semibold">
              &#x1F4A9;?
            </label>
          </div>
          {error && (
            <p role="alert" class="text-rose-700 dark:text-rose-300">
              {error}
            </p>
          )}
        </div>
        <div class="flex justify-end p-4">
          <Slot name="footerActions" />
        </div>
      </div>
    );
  },
);
