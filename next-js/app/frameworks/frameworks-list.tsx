import Card from "@/lib/components/ui/card";
import PanelHeader from "@/lib/components/ui/panel-header";
import { buttonClass } from "@/lib/components/ui/button";
import DeleteButton from "@/lib/components/delete-button";
import { getFrameworks } from "@/lib/db";
import { parseFilter, toSearch, type SearchParams } from "@/lib/query";
import type { Route } from "next";
import Link from "next/link";
import { openPanel } from "./open-panel";

export default async function FrameworksList({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<SearchParams>;
}) {
  const query = await searchParams;
  const search = toSearch(query);
  const link = (path: string) => `${path}${search}` as Route;
  const [panel, frameworks] = await Promise.all([
    params.then(({ path = [] }) => openPanel(path)),
    getFrameworks(parseFilter(query)),
  ]);
  const filterOpen = panel?.label === "Filter";

  return (
    <Card label="Frameworks">
      <Card.Header>
        <PanelHeader>Frameworks</PanelHeader>
        <div className="flex-1 flex gap-4 justify-end">
          <Link
            href={link(filterOpen ? "/frameworks" : "/frameworks/filter")}
            aria-label="Filter"
            className={buttonClass("secondary")}
          >
            F
          </Link>
          <Link href={link("/frameworks/new")} className={buttonClass("primary")}>
            ADD
          </Link>
        </div>
      </Card.Header>
      <Card.Body>
        <ul className="flex-1 overflow-auto border-t border-solid border-slate-300 dark:border-slate-50">
          {frameworks.map((framework) => {
            const selected = framework.id === panel?.id;
            return (
              <li
                key={framework.id}
                data-framework-id={framework.id}
                className={
                  "flex items-center gap-2 pr-4 border-solid border-b border-slate-300 dark:border-slate-400 transition-colors" +
                  (selected ? " bg-sky-100 dark:bg-gray-700" : " hover:bg-gray-50 dark:hover:bg-gray-800")
                }
              >
                <Link
                  href={link(selected ? "/frameworks" : `/frameworks/${framework.id}`)}
                  aria-current={selected ? "true" : undefined}
                  className="flex flex-1 flex-col p-4"
                >
                  <span className="flex gap-1">
                    <span className="font-bold">{framework.name}</span>
                    {framework.isPoop ? <span>&#x1F4A9;</span> : null}
                  </span>
                  <span
                    className={
                      "pt-1 text-xs text-slate-600" +
                      (selected ? " dark:text-slate-300" : " dark:text-slate-400")
                    }
                  >
                    {framework.description}
                  </span>
                </Link>
                <Link
                  href={link(`/frameworks/${framework.id}/edit`)}
                  className={buttonClass("primary", true)}
                >
                  EDIT
                </Link>
                <DeleteButton id={framework.id} name={framework.name} open={selected} small />
              </li>
            );
          })}
        </ul>
      </Card.Body>
      <Card.Footer>
        <span>{`${frameworks.length} ${frameworks.length === 1 ? "framework" : "frameworks"} loaded`}</span>
      </Card.Footer>
    </Card>
  );
}
