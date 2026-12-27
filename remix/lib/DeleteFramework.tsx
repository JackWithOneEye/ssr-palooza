import { useFetcher, useLocation, useParams, useSubmit } from "react-router";
import type { Framework } from "./db.server";
import { parseId } from "./id";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

/**
 * DELETE and its confirmation. Deleting the open item leads to the list;
 * deleting another one only refreshes the data.
 */
export default function DeleteFramework({
  framework,
  disabled,
  size,
}: {
  framework: Pick<Framework, "id" | "name">;
  disabled?: boolean;
  size?: "sm";
}) {
  const params = useParams();
  const { search } = useLocation();
  const submit = useSubmit();
  const fetcher = useFetcher();
  const remove = () => {
    const form = { id: String(framework.id) };
    const options = { method: "post", action: `/frameworks${search}` } as const;
    if (parseId(params.id) === framework.id) void submit(form, options);
    else void fetcher.submit(form, options);
  };
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="destructive" size={size} disabled={disabled || fetcher.state !== "idle"}>
          DELETE
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Delete framework?</DialogTitle>
        <DialogDescription className="flex-1 py-4">
          Delete <strong>{framework.name}</strong>?
        </DialogDescription>
        <div className="flex justify-end gap-4">
          <DialogClose asChild>
            <Button type="button" variant="destructive" onClick={remove}>
              Delete
            </Button>
          </DialogClose>
          <DialogClose asChild>
            {/* eslint-disable-next-line jsx-a11y-x/no-autofocus -- a dialog starts on its safe choice */}
            <Button type="button" autoFocus>
              Cancel
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
