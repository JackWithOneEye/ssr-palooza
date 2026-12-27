import { Link, useLocation } from "react-router";
import { buttonVariants } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";

export default function NotFoundPanel() {
  const { search } = useLocation();
  return (
    <Card aria-label="Not found">
      <CardHeader>
        <CardTitle>Not found</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="px-4">Framework not found</p>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Link className={buttonVariants({ variant: "outline" })} to={`/frameworks${search}`}>
          BACK
        </Link>
      </CardFooter>
    </Card>
  );
}
