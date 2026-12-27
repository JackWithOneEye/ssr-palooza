import { Link, Outlet, useLocation, useMatches, useParams, type UIMatch } from "react-router";
import database from "lib/db.server";
import DeleteFramework from "lib/DeleteFramework";
import { parseId } from "lib/id";
import { buttonVariants } from "lib/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "lib/ui/card";
import { cn } from "lib/utils";
import type { Route } from "./+types/frameworks";

export async function loader({ url }: Route.LoaderArgs) {
  return { frameworks: await database.getFrameworks(url.searchParams) };
}

export async function action({ request }: Route.ActionArgs) {
  const id = parseId(String((await request.formData()).get("id")));
  if (id) await database.deleteFramework(id);
  return null;
}

/** What a panel route tells the breadcrumbs; a `framework` of `null` means it shows "Not found". */
export type PanelMatch = UIMatch<{ framework?: object | null } | undefined, { breadcrumb?: string } | undefined>;

export default function Frameworks({ loaderData: { frameworks } }: Route.ComponentProps) {
  const { pathname, search } = useLocation();
  const openId = parseId(useParams().id);
  const panel = useMatches().at(-1) as PanelMatch;
  const current = panel.loaderData?.framework === null ? "Not found" : panel.handle?.breadcrumb;
  const filterOpen = pathname.replace(/\/$/, "") === "/frameworks/filter";
  return (
    <>
      <nav aria-label="Breadcrumbs" className="flex-none overflow-auto p-4">
        <ol className="flex gap-4">
          <li>
            <Link className="hover:underline" to="/dashboard">
              Home
            </Link>
          </li>
          <li aria-hidden>&gt;</li>
          {current && (
            <>
              <li>
                <Link className="hover:underline" to={`/frameworks${search}`}>
                  Frameworks
                </Link>
              </li>
              <li aria-hidden>&gt;</li>
            </>
          )}
          <li>
            <span aria-current="page" className="font-bold">
              {current ?? "Frameworks"}
            </span>
          </li>
        </ol>
      </nav>
      <main className="flex flex-1 gap-4 overflow-auto p-4">
        <Card aria-label="Frameworks">
          <CardHeader>
            <CardTitle>Frameworks</CardTitle>
            <div className="flex flex-1 justify-end gap-4">
              <Link
                className={buttonVariants({ variant: "outline" })}
                to={filterOpen ? `/frameworks${search}` : `/frameworks/filter${search}`}
                aria-label="Filter"
              >
                F
              </Link>
              <Link className={buttonVariants()} to={`/frameworks/new${search}`}>
                ADD
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex-1 overflow-auto border-t border-primary">
              {frameworks.map((framework) => {
                const open = framework.id === openId;
                return (
                  <li
                    key={framework.id}
                    data-framework-id={framework.id}
                    className={cn(
                      "flex items-center gap-2 border-b border-secondary-foreground pr-4 transition-colors",
                      open ? "bg-secondary" : "hover:bg-accent/50"
                    )}
                  >
                    <Link
                      to={open ? `/frameworks${search}` : `/frameworks/${framework.id}${search}`}
                      aria-current={open ? "true" : undefined}
                      className="flex flex-1 flex-col p-4"
                    >
                      <span className="flex gap-1">
                        <span className="font-bold">{framework.name}</span>
                        {framework.isPoop && <span>&#x1F4A9;</span>}
                      </span>
                      <span className="pt-1 text-xs text-slate-600 dark:text-slate-400">{framework.description}</span>
                    </Link>
                    <Link
                      className={buttonVariants({ size: "sm" })}
                      to={`/frameworks/${framework.id}/edit${search}`}
                    >
                      EDIT
                    </Link>
                    <DeleteFramework framework={framework} size="sm" />
                  </li>
                );
              })}
            </ul>
          </CardContent>
          <CardFooter>
            <span>{`${frameworks.length} ${frameworks.length === 1 ? "framework" : "frameworks"} loaded`}</span>
          </CardFooter>
        </Card>
        <Outlet />
      </main>
    </>
  );
}
