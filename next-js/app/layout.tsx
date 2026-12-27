import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import Menu from "./menu";

export const metadata: Metadata = {
  title: "LISTS!",
  description: "just lists",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-black dark:bg-slate-950 dark:text-white font-sans">
        <div className="h-screen flex flex-col">
          <nav className="flex items-center px-1 py-2 bg-gray-100 dark:bg-gray-900 shadow-sm">
            <div className="basis-1/3">
              <Menu />
            </div>
            <div className="flex basis-1/3 justify-center">
              <Link className="text-2xl font-bold tracking-tight mx-2" href="/">
                LISTS!
              </Link>
            </div>
          </nav>
          {children}
        </div>
      </body>
    </html>
  );
}
