import Form from "next/form";
import Card from "@/lib/components/ui/card";
import PanelHeader from "@/lib/components/ui/panel-header";
import Button from "@/lib/components/ui/button";
import { parseFilter, type SearchParams } from "@/lib/query";

const field =
  "p-1 outline-hidden border-solid border rounded-md border-black dark:border-white dark:bg-slate-800 dark:hover:bg-slate-700 dark:focus:bg-slate-700";

export default async function FrameworksFilterPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const filter = parseFilter(await searchParams);
  return (
    <Card label="Filter">
      <Card.Header>
        <PanelHeader>Filter</PanelHeader>
      </Card.Header>
      <Card.Body>
        {/* The key resets the uncontrolled fields when the query string changes. */}
        <Form key={JSON.stringify(filter)} action="/frameworks/filter" className="flex flex-col h-full">
          <div className="flex flex-col flex-1 gap-6 px-4 overflow-auto">
            <div className="flex flex-col justify-between gap-2">
              <label htmlFor="filter-order-by" className="font-semibold">
                Order by
              </label>
              <select id="filter-order-by" className={field} name="orderBy" defaultValue={filter.orderBy}>
                <option value="id">ID</option>
                <option value="name">Name</option>
              </select>
            </div>
            <div className="flex flex-col justify-between gap-2">
              <label htmlFor="filter-name" className="font-semibold">
                Name
              </label>
              <input
                id="filter-name"
                className={field}
                name="name"
                type="text"
                autoComplete="off"
                defaultValue={filter.name}
              />
            </div>
            <div className="flex flex-col justify-between gap-2">
              <label htmlFor="filter-description" className="font-semibold">
                Description
              </label>
              <input
                id="filter-description"
                className={field}
                name="description"
                type="text"
                autoComplete="off"
                defaultValue={filter.description}
              />
            </div>
            <div className="flex flex-col justify-between gap-2">
              <label htmlFor="filter-is-poop" className="font-semibold">
                &#x1F4A9;?
              </label>
              <select
                id="filter-is-poop"
                className={field}
                name="isPoop"
                defaultValue={filter.isPoop === undefined ? "" : String(filter.isPoop)}
              >
                <option value="">-</option>
                <option value="true">yes</option>
                <option value="false">no</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-4 p-4">
            <Button variant="secondary" type="submit" form="filter-reset">
              RESET
            </Button>
            <Button variant="primary" type="submit">
              SUBMIT
            </Button>
          </div>
        </Form>
        <Form id="filter-reset" action="/frameworks/filter">{null}</Form>
      </Card.Body>
    </Card>
  );
}
