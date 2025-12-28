import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  route("login", "routes/login.tsx"),
  route("logout", "routes/logout.tsx"),
  route("dashboard", "routes/dashboard.tsx", [
    index("routes/dashboard.index.tsx"),
    route("posts", "routes/dashboard.posts.tsx"),
    route("posts/new", "routes/dashboard.posts.new.tsx"),
    route("posts/:id/edit", "routes/dashboard.posts.$id.edit.tsx"),
  ]),
] satisfies RouteConfig;
