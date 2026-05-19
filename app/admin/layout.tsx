import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { isAdminAuthed } from "@/lib/auth";
import { LayoutDashboard, ShoppingCart, LogOut } from "lucide-react";

export const dynamic = "force-dynamic";

/**
 * Single admin layout for the whole /admin tree.
 *
 * /admin/login bypasses the auth gate AND the chrome — otherwise the
 * unauthenticated visitor would be redirected to /admin/login, which would
 * re-enter this same layout, which would redirect again = infinite loop.
 *
 * Path detection relies on the `x-pathname` header injected by middleware.ts.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  const path = h.get("x-pathname") ?? "";

  if (path.startsWith("/admin/login")) {
    return <>{children}</>;
  }

  if (!(await isAdminAuthed())) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <h1 className="text-lg font-semibold tracking-tight">Pawtrait Command Center</h1>
        <nav className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-3 py-1.5 hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-white"
            href="/admin"
          >
            <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
          </Link>
          <Link
            className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-3 py-1.5 hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-white"
            href="/admin/orders"
          >
            <ShoppingCart className="h-3.5 w-3.5" /> Pedidos
          </Link>
          <form action="/api/admin/logout" method="POST" className="inline">
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-3 py-1.5 text-zinc-500 hover:border-red-500 hover:text-red-600 dark:border-zinc-700"
            >
              <LogOut className="h-3.5 w-3.5" /> Salir
            </button>
          </form>
        </nav>
      </div>
      {children}
    </div>
  );
}
