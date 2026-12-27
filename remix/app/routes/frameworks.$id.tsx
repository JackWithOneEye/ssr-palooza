import { data, Link, useLocation } from "react-router";
import database from "lib/db.server";
import { parseId } from "lib/id";
import NotFoundPanel from "lib/NotFoundPanel";
import { buttonVariants } from "lib/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "lib/ui/card";
import { Checkbox } from "lib/ui/checkbox";
import { Label } from "lib/ui/label";
import type { Route } from "./+types/frameworks.$id";

export const handle = { breadcrumb: "Framework" };

export async function loader({ params }: Route.LoaderArgs) {
  const id = parseId(params.id);
  const framework = (id && (await database.getFramework(id))) || null;
  return data({ framework }, { status: framework ? 200 : 404 });
}

export default function FrameworkDetail({ loaderData: { framework } }: Route.ComponentProps) {
  const { search } = useLocation();
  if (!framework) return <NotFoundPanel />;
  return (
    <Card aria-label="Framework">
      <CardHeader>
        <CardTitle>{framework.name}</CardTitle>
        <div className="flex flex-1 justify-end">
          <Link className={buttonVariants()} to={`/frameworks/${framework.id}/edit${search}`}>
            EDIT
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-1 flex-col gap-6 overflow-auto px-4">
          <div className="flex flex-col justify-between gap-2">
            <div className="font-semibold">Name</div>
            <div className="rounded-md border border-input p-1">{framework.name}</div>
          </div>
          <div className="flex flex-col justify-between gap-2">
            <div className="font-semibold">Description</div>
            <div className="h-26 overflow-auto rounded-md border border-input p-1 whitespace-pre-line">
              {framework.description}
            </div>
          </div>
          <div className="flex items-center gap-4 text-xl">
            <Checkbox id="isPoop" checked={framework.isPoop} disabled />
            <Label htmlFor="isPoop">&#x1F4A9;?</Label>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Link className={buttonVariants({ variant: "outline" })} to={`/frameworks${search}`}>
          BACK
        </Link>
      </CardFooter>
    </Card>
  );
}
