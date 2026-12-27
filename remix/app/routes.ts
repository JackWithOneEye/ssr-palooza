import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("dashboard", "routes/dashboard.tsx"),
  route("frameworks", "routes/frameworks.tsx", [
    route("filter", "routes/frameworks.filter.tsx"),
    route("new", "routes/frameworks.new.tsx"),
    route(":id", "routes/frameworks.$id.tsx"),
    route(":id/edit", "routes/frameworks.$id.edit.tsx"),
  ]),
  route("*", "routes/$.tsx"),
] satisfies RouteConfig;
