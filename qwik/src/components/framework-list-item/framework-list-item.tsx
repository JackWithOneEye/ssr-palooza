import { component$, useContext } from "@qwik.dev/core";
import { Link, useLocation } from "@qwik.dev/router";
import type { Framework } from "~/lib/db";
import { DeletingContext } from "~/lib/deleting";
import { Button, buttonClass } from "../button/button";

export interface FrameworkListItemProps {
  framework: Framework;
  selected: boolean;
}

export const FrameworkListItem = component$<FrameworkListItemProps>(
  ({ framework, selected }) => {
    const deleting = useContext(DeletingContext);
    const loc = useLocation();
    const search = loc.url.search;
    return (
      <div
        data-framework-id={framework.id}
        class={{
          "flex items-center gap-2 border-b border-indigo-100 pr-4 transition-colors dark:border-white": true,
          "bg-indigo-100 dark:bg-indigo-900": selected,
          "hover:bg-indigo-50 dark:hover:bg-indigo-900/40": !selected,
        }}
      >
        <Link
          class="flex flex-1 flex-col p-4"
          href={
            selected
              ? `/frameworks${search}`
              : `/frameworks/${framework.id}${search}`
          }
          aria-current={selected ? "true" : undefined}
        >
          <span class="flex gap-1">
            <span class="font-bold">{framework.name}</span>
            {framework.isPoop && <span>&#x1F4A9;</span>}
          </span>
          <span class="pt-1 text-xs text-slate-600 dark:text-stone-300">
            {framework.description}
          </span>
        </Link>
        <Link
          class={buttonClass("primary", true)}
          href={`/frameworks/${framework.id}/edit${search}`}
        >
          EDIT
        </Link>
        <Button
          variant="warning"
          small
          onClick$={() => (deleting.value = framework)}
        >
          DELETE
        </Button>
      </div>
    );
  },
);
