import { redirect } from "react-router";

import type { Route } from "./+types/index";
import { getSession } from "../sessions.server";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request);
  const hasSession = Boolean(session.get("accessToken"));
  throw redirect(hasSession ? "/dashboard" : "/login");
}

export default function Index() {
  return null;
}
