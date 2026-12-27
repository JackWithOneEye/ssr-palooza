"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const sections = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Frameworks", href: "/frameworks" },
] as const;

const item =
  "border-l-4 border-transparent hover:bg-gray-200 has-aria-[current=page]:border-sky-500 dark:hover:bg-gray-800";

export default function Menu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const close = () => dialog.current?.close();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        className="rounded-sm px-2 py-2 hover:bg-gray-200 dark:hover:bg-gray-800"
        onClick={() => dialog.current?.showModal()}
      >
        MENU
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="menu-title"
        className="menu m-0 h-full max-h-none w-64 bg-white p-0 text-black backdrop:bg-black/60 dark:bg-gray-900 dark:text-white"
        onClick={(event) => {
          // The dialog itself is only hit outside its content, on the backdrop.
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="flex h-full flex-col overflow-y-auto p-4">
          <div className="flex items-center pt-2 pb-4 pl-1">
            <button
              type="button"
              aria-label="Close menu"
              className="mr-4 flex h-8 w-8 items-center justify-center p-2 hover:bg-gray-200 dark:hover:bg-gray-800"
              onClick={close}
            >
              <span className="font-mono" aria-hidden="true">
                x
              </span>
            </button>
            <span id="menu-title">Menu</span>
          </div>
          <ul className="flex-1">
            {sections.map(({ label, href }) => {
              const current = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href} className={item}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className="ml-1 block"
                    onClick={close}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
            <li className={item}>
              <span className="ml-1 block">Movies</span>
            </li>
            <li className={item}>
              <span className="ml-1 block">People</span>
            </li>
          </ul>
        </div>
      </dialog>
    </>
  );
}
