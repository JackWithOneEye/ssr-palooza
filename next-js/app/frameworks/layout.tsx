// Every panel reads the database and the query string while rendering.
export const dynamic = "force-dynamic";

/** The list and the breadcrumbs are slots, since only pages receive the query string. */
export default function FrameworksLayout({
  children,
  breadcrumbs,
  list,
}: {
  children: React.ReactNode;
  breadcrumbs: React.ReactNode;
  list: React.ReactNode;
}) {
  return (
    <>
      {breadcrumbs}
      <main className="flex flex-1 gap-4 overflow-auto p-4">
        {list}
        {children}
      </main>
    </>
  );
}
