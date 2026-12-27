import { toSearch, type SearchParams } from "@/lib/query";
import type { Route } from "next";
import Link from "next/link";
import { openPanel } from "./open-panel";

export default async function Breadcrumbs({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<SearchParams>;
}) {
  const { path = [] } = await params;
  const panel = await openPanel(path);
  return (
    <nav aria-label="Breadcrumbs" className="flex-none flex gap-4 p-4 overflow-auto">
      <Link href="/dashboard" className="hover:underline">
        Home
      </Link>
      <span aria-hidden="true">{">"}</span>
      {panel && (
        <>
          <Link
            href={`/frameworks${toSearch(await searchParams)}` as Route}
            className="hover:underline"
          >
            Frameworks
          </Link>
          <span aria-hidden="true">{">"}</span>
        </>
      )}
      <span aria-current="page" className="font-bold">
        {panel?.label ?? "Frameworks"}
      </span>
    </nav>
  );
}
