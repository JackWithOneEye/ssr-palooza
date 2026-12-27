import { Link } from "react-router";

export default function Dashboard() {
  return (
    <main className="flex w-full flex-1 items-center justify-center gap-4 overflow-auto p-4">
      <ul className="list-inside list-disc">
        <li className="border-l-4 border-transparent hover:bg-accent">
          <Link className="ml-1" to="/frameworks">
            Frameworks
          </Link>
        </li>
      </ul>
    </main>
  );
}
