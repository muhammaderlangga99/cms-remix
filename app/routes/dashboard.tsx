import { Link, Outlet, useLocation } from "react-router";

import type { Route } from "./+types/dashboard";
import { requireUser } from "../services/auth.server";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
  };
}

function NavLink({ to, label }: { to: string; label: string }) {
  const location = useLocation();
  const isActive = location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`rounded-lg px-3 py-2 text-sm font-medium ${
        isActive
          ? "bg-sky-500 text-slate-950"
          : "text-slate-200 hover:bg-slate-800"
      }`}
    >
      {label}
    </Link>
  );
}

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 ring-1 ring-sky-500/40">
              CMS
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">
                Remix CMS + Directus
              </p>
              <p className="text-xs text-slate-400">
                Semua API Directus dibungkus server Remix.
              </p>
            </div>
          </div>

          <form action="/logout" method="post">
            <button
              type="submit"
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-500 hover:text-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
            >
              Keluar
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-8">
        <nav className="flex gap-2 rounded-xl border border-slate-800 bg-slate-900/50 p-2">
          <NavLink to="/dashboard" label="Ringkasan" />
          <NavLink to="/dashboard/posts" label="Post" />
          <a
            href="https://docs.directus.io"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            Docs Directus
          </a>
        </nav>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-sky-500/5">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
