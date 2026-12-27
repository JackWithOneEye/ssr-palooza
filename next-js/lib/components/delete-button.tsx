"use client";

import { deleteFramework } from "@/app/frameworks/actions";
import Button from "@/lib/components/ui/button";
import { useSearchParams } from "next/navigation";
import { useId, useRef, useTransition } from "react";

type DeleteButtonProps = {
  id: number;
  name: string;
  /** Whether the item is open in a panel, which closes after the delete. */
  open: boolean;
  disabled?: boolean;
  small?: boolean;
};

export default function DeleteButton({ id, name, open, disabled, small }: DeleteButtonProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const search = useSearchParams().toString();
  const [pending, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      await deleteFramework(id, search ? `?${search}` : "", open);
      dialog.current?.close();
    });

  return (
    <>
      <Button
        variant="warning"
        small={small}
        disabled={disabled || pending}
        onClick={() => {
          dialog.current?.showModal();
          cancel.current?.focus();
        }}
      >
        DELETE
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto bg-transparent p-0 text-black backdrop:bg-black/60 dark:text-white"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="flex min-h-[250px] min-w-[500px] flex-col rounded-lg bg-white p-4 dark:bg-gray-900">
          <h2
            id={titleId}
            className="mb-2 w-fit border-b-4 border-sky-500 pb-1 text-2xl font-bold tracking-tight"
          >
            Delete framework?
          </h2>
          <p className="flex-1 py-4">
            Delete <strong>{name}</strong>?
          </p>
          <div className="flex justify-end gap-4">
            <Button variant="warning" disabled={pending} onClick={confirm}>
              Delete
            </Button>
            <Button ref={cancel} variant="primary" onClick={() => dialog.current?.close()}>
              Cancel
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
