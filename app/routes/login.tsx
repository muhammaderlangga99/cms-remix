import { Form, Link, redirect, useActionData, useNavigation } from "react-router";

import type { Route } from "./+types/login";
import { createUserSession } from "../services/auth.server";
import { getSession } from "../sessions.server";

type ActionData = {
  message?: string;
};

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request);
  if (session.get("accessToken")) {
    throw redirect("/dashboard");
  }

  return Response.json({});
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string") {
    return Response.json(
      { message: "Email dan password tidak valid." } satisfies ActionData,
      { status: 400 },
    );
  }

  try {
    return await createUserSession(request, email, password);
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return Response.json(
      { message: "Gagal login, periksa kembali kredensial Anda." } satisfies ActionData,
      { status: 400 },
    );
  }
}

export default function Login() {
  const actionData = useActionData<ActionData>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
        <header className="text-center">
          <p className="text-sm font-semibold text-sky-400">Remix CMS</p>
          <h1 className="mt-2 text-2xl font-bold">Masuk ke dashboard</h1>
          <p className="text-sm text-slate-400">
            Otentikasi terjadi lewat Directus API tetapi token disimpan di
            cookie httpOnly di server Remix.
          </p>
        </header>

        <Form
          method="post"
          className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl shadow-sky-500/5"
        >
          <div className="flex flex-col gap-4">
            <label className="text-sm font-medium text-slate-200">
              Email
              <input
                type="email"
                name="email"
                required
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </label>

            <label className="text-sm font-medium text-slate-200">
              Password
              <input
                type="password"
                name="password"
                required
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </label>
          </div>

          {actionData?.message ? (
            <p className="mt-3 rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
              {actionData.message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 w-full rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Memproses..." : "Masuk"}
          </button>
        </Form>

        <p className="text-center text-xs text-slate-500">
          Dashboard Directus hanya untuk super-admin / developer. Writer &
          editor menggunakan panel Remix ini.
        </p>

        <div className="text-center">
          <Link
            to="https://docs.directus.io"
            className="text-xs text-sky-400 hover:underline"
          >
            Dokumentasi Directus
          </Link>
        </div>
      </div>
    </div>
  );
}
