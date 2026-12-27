import { buttonClass } from "@/lib/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 overflow-auto p-4">
      <h1 className="text-2xl font-bold tracking-tight">Not found</h1>
      <Link className={buttonClass("secondary")} href="/dashboard">
        Dashboard
      </Link>
    </main>
  );
}
