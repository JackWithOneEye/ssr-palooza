import { component$ } from "@qwik.dev/core";
import { Link, useLocation } from "@qwik.dev/router";

export interface BreadcrumbsProps {
  current?: string;
}

export const Breadcrumbs = component$<BreadcrumbsProps>(({ current }) => {
  const loc = useLocation();
  return (
    <nav
      aria-label="Breadcrumbs"
      class="absolute inset-x-0 top-0 overflow-auto p-4"
    >
      <ol class="flex gap-4">
        <li class="flex gap-4">
          <Link class="hover:underline" href="/dashboard">
            Home
          </Link>
          <span aria-hidden="true">{">"}</span>
        </li>
        {current ? (
          <>
            <li class="flex gap-4">
              <Link
                class="hover:underline"
                href={`/frameworks${loc.url.search}`}
              >
                Frameworks
              </Link>
              <span aria-hidden="true">{">"}</span>
            </li>
            <li>
              <span class="font-bold" aria-current="page">
                {current}
              </span>
            </li>
          </>
        ) : (
          <li>
            <span class="font-bold" aria-current="page">
              Frameworks
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
});
