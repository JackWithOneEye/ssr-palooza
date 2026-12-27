import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import Menu from "lib/Menu";
import type { Route } from "./+types/root";
import stylesheet from "./tailwind.css?url";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: stylesheet }];

export const meta: Route.MetaFunction = () => [
  { title: "LISTS!" },
  { name: "description", content: "just lists" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <div className="flex h-screen flex-col">
          <header className="flex items-center bg-card px-1 py-2 shadow-sm">
            <div className="basis-1/3">
              <Menu />
            </div>
            <div className="flex basis-1/3 justify-center">
              <Link className="mx-2 text-2xl font-bold tracking-tight" to="/">
                LISTS!
              </Link>
            </div>
          </header>
          {children}
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
