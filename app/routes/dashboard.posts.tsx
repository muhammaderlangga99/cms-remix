import { Form, Link, useLoaderData } from "react-router";

import type { Route } from "./+types/dashboard.posts";
import type { DirectusPost } from "../services/directus.server";
import { requireUser } from "../services/auth.server";
import { fetchPosts } from "../services/directus.server";
import { isAdmin, isEditor } from "../utils/permissions";

type LoaderData = {
  posts: DirectusPost[];
  viewer: {
    id: string;
    role: string;
    email: string;
  };
};

export async function loader({
  request,
}: Route.LoaderArgs): Promise<LoaderData> {
  const user = await requireUser(request);
  const posts = await fetchPosts(user.accessToken);

  // Jangan expose token ke client.
  return {
    posts,
    viewer: {
      id: user.id,
      role: user.role,
      email: user.email,
    },
  } satisfies LoaderData;
}

export default function DashboardPosts() {
  const { posts, viewer } = useLoaderData<LoaderData>();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">Koleksi: posts</p>
          <h2 className="text-xl font-bold text-slate-50">Daftar Post</h2>
        </div>
        <Link
          to="/dashboard/posts/new"
          className="rounded-lg bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          Tulis Post
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800">
        <table className="min-w-full divide-y divide-slate-800 text-sm">
          <thead className="bg-slate-900/80 text-slate-300">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Judul</th>
              <th className="px-4 py-3 text-left font-semibold">Status</th>
              <th className="px-4 py-3 text-left font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/40">
            {posts.map((post) => (
              <tr key={post.id}>
                <td className="px-4 py-3 text-slate-100">{post.title}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-800 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-slate-200">
                    {post.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/dashboard/posts/${post.id}/edit`}
                      className="text-sm font-semibold text-sky-400 hover:underline"
                    >
                      Edit
                    </Link>
                    {(isEditor(viewer.role) || isAdmin(viewer.role)) && (
                      <Form
                        method="post"
                        action={`/dashboard/posts/${post.id}/edit`}
                      >
                        <input type="hidden" name="intent" value="publish" />
                        <button
                          type="submit"
                          className="text-sm font-semibold text-emerald-400 hover:underline"
                        >
                          Publikasikan
                        </button>
                      </Form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500">
        Semua data berasal dari Directus melalui server Remix. Token tidak
        pernah diekspose ke browser.
      </p>
    </div>
  );
}
