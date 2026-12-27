import * as DialogPrimitive from "@radix-ui/react-dialog";
import { NavLink } from "react-router";
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTrigger } from "./ui/dialog";

const item = "border-l-4 border-transparent hover:bg-accent has-aria-[current=page]:border-primary";

export default function Menu() {
  return (
    <Dialog>
      <DialogTrigger className="rounded-sm px-2 py-2 hover:bg-accent">MENU</DialogTrigger>
      <DialogPortal>
        <DialogOverlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto bg-background p-4 duration-400 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left"
        >
          <div className="flex items-center pt-2 pb-4 pl-1">
            <DialogClose
              className="mr-4 flex h-8 w-8 items-center justify-center p-2 hover:bg-accent"
              aria-label="Close menu"
            >
              <span className="font-mono" aria-hidden="true">
                x
              </span>
            </DialogClose>
            <DialogPrimitive.Title>Menu</DialogPrimitive.Title>
          </div>
          <ul className="flex-1">
            {[
              ["/dashboard", "Dashboard"],
              ["/frameworks", "Frameworks"],
            ].map(([to, label]) => (
              <li key={to} className={item}>
                <DialogClose asChild>
                  <NavLink to={to} className="ml-1 block">
                    {label}
                  </NavLink>
                </DialogClose>
              </li>
            ))}
            <li className={item}>
              <span className="ml-1 block">Movies</span>
            </li>
            <li className={item}>
              <span className="ml-1 block">People</span>
            </li>
          </ul>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
