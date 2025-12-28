import { useRouteLoaderData } from "react-router";

import type { Route } from "./+types/dashboard.index";
import type { loader as dashboardLoader } from "./dashboard";
import { requireUser } from "../services/auth.server";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  return { email: user.email, role: user.role };
}

export default function DashboardIndex() {
  const user = useRouteLoaderData<typeof dashboardLoader>("routes/dashboard");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm font-semibold text-sky-400">
          Selamat datang, {user?.user.email ?? "user"}!
        </p>
        <h2 className="text-xl font-bold text-slate-50">Ringkasan akses</h2>
        <p className="text-sm text-slate-400">
          Dashboard ini adalah gateway aman: browser tidak pernah berbicara
          langsung ke Directus. Semua request lewat server Remix dan token
          disimpan di cookie httpOnly.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <h3 className="text-sm font-semibold text-slate-100">
            Role & alur konten
          </h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-300">
            <li>• Penulis (writer) hanya membuat & mengedit draft.</li>
            <li>• Editor memindahkan draft ke status review.</li>
            <li>• Admin berhak mem-publish.</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <h3 className="text-sm font-semibold text-slate-100">
            Praktik keamanan
          </h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-300">
            <li>• Token Directus hanya hidup di cookie httpOnly.</li>
            <li>• Semua route /dashboard wajib melalui middleware requireUser.</li>
            <li>• Directus Dashboard hanya untuk super-admin/developer.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
