import { redirect } from "react-router";

import { commitSession, destroySession, getSession } from "../sessions.server";
import {
  fetchDirectusUser,
  loginToDirectus,
} from "./directus.server";

type RoleSlug = "writer" | "editor" | "admin";

export type AuthenticatedUser = {
  id: string;
  email: string;
  role: RoleSlug;
  accessToken: string;
};

function mapRoleSlug(slug?: string): RoleSlug {
  if (slug === "admin") return "admin";
  if (slug === "editor") return "editor";
  return "writer";
}

export async function requireUser(request: Request) {
  const session = await getSession(request);
  const accessToken = session.get("accessToken");
  const userId = session.get("userId");
  const role = session.get("role") as RoleSlug | undefined;
  const email = session.get("email") as string | undefined;

  if (!accessToken || !userId || !role || !email) {
    throw redirect("/login");
  }

  return {
    id: userId as string,
    email,
    role,
    accessToken,
  } satisfies AuthenticatedUser;
}

export async function createUserSession(
  request: Request,
  email: string,
  password: string,
) {
  if (!email || !password) {
    throw Response.json(
      { message: "Email dan password wajib diisi." },
      { status: 400 },
    );
  }

  const accessToken = await loginToDirectus(email, password);
  const user = await fetchDirectusUser(accessToken);

  const session = await getSession(request);
  session.set("accessToken", accessToken);
  session.set("userId", user.id);
  session.set("role", mapRoleSlug(user.role?.slug));
  session.set("email", user.email);

  return redirect("/dashboard", {
    headers: {
      "Set-Cookie": await commitSession(session),
    },
  });
}

export async function logout(request: Request) {
  const session = await getSession(request);
  return redirect("/login", {
    headers: {
      "Set-Cookie": await destroySession(session),
    },
  });
}
