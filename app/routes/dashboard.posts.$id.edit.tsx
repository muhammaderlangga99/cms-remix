import {
  Form,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
} from "react-router";

import type { Route } from "./+types/dashboard.posts.$id.edit";
import { requireUser } from "../services/auth.server";
import {
  fetchPostById,
  updatePost,
} from "../services/directus.server";
import {
  isAdmin,
  isEditor,
  isWriter,
  resolveStatusForRole,
} from "../utils/permissions";

type ActionData = {
  message?: string;
};

type LoaderData = {
  post: Awaited<ReturnType<typeof fetchPostById>>;
  viewer: { id: string; role: string };
};

export async function loader({
  request,
  params,
}: Route.LoaderArgs): Promise<LoaderData> {
  const user = await requireUser(request);
  const postId = params.id;

  if (!postId) {
    throw Response.json({ message: "ID post tidak valid." }, { status: 400 });
  }

  const post = await fetchPostById(user.accessToken, postId);

  if (isWriter(user.role)) {
    if (post.status !== "draft") {
      throw Response.json(
        { message: "Penulis hanya boleh mengedit draft." },
        { status: 403 },
      );
    }
    if (post.user_created && post.user_created !== user.id) {
      throw Response.json(
        { message: "Penulis hanya boleh mengedit draft miliknya." },
        { status: 403 },
      );
    }
  }

  return {
    post,
    viewer: { id: user.id, role: user.role },
  } satisfies LoaderData;
}

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireUser(request);
  const postId = params.id;

  if (!postId) {
    return Response.json(
      { message: "ID post tidak valid." } satisfies ActionData,
      { status: 400 },
    );
  }

  const formData = await request.formData();
  const intent = formData.get("intent");
  const title = formData.get("title");
  const content = formData.get("content");
  const requestedStatus = formData.get("status");

  if (typeof intent === "string" && intent === "publish") {
    if (!isEditor(user.role) && !isAdmin(user.role)) {
      return Response.json(
        { message: "Hanya editor atau admin yang boleh publish." } satisfies ActionData,
        { status: 403 },
      );
    }
    await updatePost(user.accessToken, postId, { status: "published" });
    return redirect("/dashboard/posts");
  }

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
    await updatePost(user.accessToken, postId, { title, content, status });
    return redirect("/dashboard/posts");
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return Response.json(
      { message: "Gagal memperbarui post." } satisfies ActionData,
      { status: 400 },
    );
  }
}

export default function EditPost() {
  const { post, viewer } = useLoaderData<LoaderData>();
  const actionData = useActionData<ActionData>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";
  const canChangeStatus = isEditor(viewer.role) || isAdmin(viewer.role);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">Edit Post</p>
          <h2 className="text-xl font-bold text-slate-50">{post.title}</h2>
        </div>
      </div>

      <Form method="post" className="flex flex-col gap-4">
        <label className="text-sm font-semibold text-slate-200">
          Judul
          <input
            type="text"
            name="title"
            defaultValue={post.title}
            required
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
        </label>

        <label className="text-sm font-semibold text-slate-200">
          Konten
          <textarea
            name="content"
            defaultValue={post.content}
            required
            rows={6}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
        </label>

        <label className="text-sm font-semibold text-slate-200">
          Status
          <select
            name="status"
            defaultValue={post.status}
            disabled={!canChangeStatus}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="draft">Draft</option>
            <option value="in_review">Review</option>
            <option value="published">Publish</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">
            Writer dikunci di Draft, Editor bisa Review, Admin bisa Publish.
          </p>
        </label>

        {actionData?.message ? (
          <p className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
            {actionData.message}
          </p>
        ) : null}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </div>
      </Form>
    </div>
  );
}
