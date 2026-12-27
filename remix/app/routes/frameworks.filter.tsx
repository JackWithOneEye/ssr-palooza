import { Form, useSearchParams } from "react-router";
import { Button } from "lib/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "lib/ui/card";
import { Input, Select } from "lib/ui/input";
import { Label } from "lib/ui/label";

export const handle = { breadcrumb: "Filter" };

export default function FrameworksFilter() {
  const [query] = useSearchParams();
  const isPoop = query.get("isPoop");
  return (
    <Card aria-label="Filter">
      <CardHeader>
        <CardTitle>Filter</CardTitle>
      </CardHeader>
      <CardContent>
        <Form key={query.toString()} className="flex h-full flex-col">
          <div className="flex flex-1 flex-col gap-6 overflow-auto px-4">
            <div className="flex flex-col justify-between gap-2">
              <Label htmlFor="orderBy">Order by</Label>
              <Select id="orderBy" name="orderBy" defaultValue={query.get("orderBy") === "id" ? "id" : "name"}>
                <option value="id">ID</option>
                <option value="name">Name</option>
              </Select>
            </div>
            <div className="flex flex-col justify-between gap-2">
              <Label htmlFor="name">Name</Label>
              <Input type="text" id="name" name="name" autoComplete="off" defaultValue={query.get("name") ?? ""} />
            </div>
            <div className="flex flex-col justify-between gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                type="text"
                id="description"
                name="description"
                autoComplete="off"
                defaultValue={query.get("description") ?? ""}
              />
            </div>
            <div className="flex flex-col justify-between gap-2">
              <Label htmlFor="isPoop">&#x1F4A9;?</Label>
              <Select id="isPoop" name="isPoop" defaultValue={isPoop === "true" || isPoop === "false" ? isPoop : ""}>
                <option value="">-</option>
                <option value="true">yes</option>
                <option value="false">no</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-4 p-4">
            <Button type="submit" form="filter-reset" variant="outline">
              RESET
            </Button>
            <Button type="submit">SUBMIT</Button>
          </div>
        </Form>
        <Form id="filter-reset" />
      </CardContent>
    </Card>
  );
}
