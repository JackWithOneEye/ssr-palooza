import { data, Link } from "react-router";
import { buttonVariants } from "lib/ui/button";

export function loader() {
  return data(null, { status: 404 });
}

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 overflow-auto p-4">
      <h1 className="text-2xl font-bold tracking-tight">Not found</h1>
      <Link className={buttonVariants({ variant: "outline" })} to="/dashboard">
        Dashboard
      </Link>
    </main>
  );
}
