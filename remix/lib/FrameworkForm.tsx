import { Form, Link, useNavigation } from "react-router";
import type { Framework, FrameworkValues } from "./db.server";
import DeleteFramework from "./DeleteFramework";
import { Button, buttonVariants } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

/** The create and edit panel. Editing an existing item also offers DELETE. */
export default function FrameworkForm({
  label,
  title,
  framework,
  saved,
  error,
  cancel,
}: {
  label: string;
  title: string;
  framework: FrameworkValues;
  saved?: Framework;
  error?: string;
  cancel: string;
}) {
  const navigation = useNavigation();
  const saving = navigation.state !== "idle" && navigation.formMethod === "POST";
  return (
    <Card aria-label={label}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form method="post" className="flex h-full flex-col">
          <div className="flex flex-1 flex-col gap-6 overflow-auto px-4">
            <div className="flex flex-col justify-between gap-2">
              <Label htmlFor="name">Name</Label>
              <Input type="text" id="name" name="name" autoComplete="off" required defaultValue={framework.name} />
            </div>
            <div className="flex flex-col justify-between gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={4}
                autoComplete="off"
                required
                defaultValue={framework.description}
              />
            </div>
            <div className="flex items-center gap-4 text-xl">
              <Checkbox id="isPoop" name="isPoop" defaultChecked={framework.isPoop} />
              <Label htmlFor="isPoop">&#x1F4A9;?</Label>
            </div>
            {error && (
              <p role="alert" className="text-red-700 dark:text-red-400">
                {error}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-4 p-4">
            {saved && (
              <div className="flex-1">
                <DeleteFramework framework={saved} disabled={saving} />
              </div>
            )}
            <Link className={buttonVariants({ variant: "outline" })} to={cancel}>
              CANCEL
            </Link>
            <Button type="submit" disabled={saving}>
              SAVE
            </Button>
          </div>
        </Form>
      </CardContent>
    </Card>
  );
}
