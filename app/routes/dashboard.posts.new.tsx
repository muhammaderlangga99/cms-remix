import { Form, redirect, useActionData, useNavigation } from "react-router";

import type { Route } from "./+types/dashboard.posts.new";
import { requireUser } from "../services/auth.server";
import { createPost } from "../services/directus.server";
import { resolveStatusForRole } from "../utils/permissions";

type ActionData = {
  message?: string;
};

type LoaderData = Record<string, never>;

export async function loader({ request }: Route.LoaderArgs) {
  await requireUser(request);
  return {} satisfies LoaderData;
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUser(request);
  const formData = await request.formData();
  const title = formData.get("title");
  const content = formData.get("content");
  const requestedStatus = formData.get("status");

  if (typeof title !== "string" || typeof content !== "string") {
    return Response.json(
      { message: "Judul dan konten wajib diisi." } satisfies ActionData,
      { status: 400 },
    );
  }

  const status = resolveStatusForRole(
    user.role,
    typeof requestedStatus === "string" ? requestedStatus : undefined,
  );

  try {
    await createPost(user.accessToken, { title, content, status });
    return redirect("/dashboard/posts");
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return Response.json(
      { message: "Gagal membuat post." } satisfies ActionData,
      { status: 400 },
    );
  }
}

export default function NewPost() {
  const actionData = useActionData<ActionData>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-slate-400">Alur konten</p>
        <h2 className="text-xl font-bold text-slate-50">Buat Post Baru</h2>
      </div>

      <Form method="post" className="flex flex-col gap-4">
        <label className="text-sm font-semibold text-slate-200">
          Judul
          <input
            type="text"
            name="title"
            required
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
        </label>

        <label className="text-sm font-semibold text-slate-200">
          Konten
          <textarea
            name="content"
            required
            rows={6}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
        </label>

        <label className="text-sm font-semibold text-slate-200">
          Status awal
          <select
            name="status"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          >
            <option value="draft">Draft</option>
            <option value="in_review">Review</option>
            <option value="published">Publish</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">
            Writer akan dipaksa tetap Draft, Editor boleh Review, Admin boleh
            Publish.
          </p>
        </label>

        {actionData?.message ? (
          <p className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
            {actionData.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Menyimpan..." : "Simpan"}
        </button>
      </Form>
    </div>
  );
}
