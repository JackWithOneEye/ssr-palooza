import Link from "next/link";

export default function Dashboard() {
  return (
    <main className="flex flex-1 items-center justify-center gap-4 overflow-auto p-4">
      <ul className="list-disc list-inside">
        <li className="border-l-4 border-transparent hover:bg-gray-200 dark:hover:bg-gray-700">
          <Link className="cursor-pointer ml-1" href="/frameworks">
            Frameworks
          </Link>
        </li>
      </ul>
    </main>
  );
}
