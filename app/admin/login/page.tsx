import { Lock } from "lucide-react";
import { redirect } from "next/navigation";
import { isAdminAuthed } from "@/lib/auth";

export const metadata = { title: "Acceso admin" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ err?: string }>;
}) {
  if (await isAdminAuthed()) redirect("/admin");
  const params = await searchParams;
  const error = params.err === "1";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 sm:px-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <Lock className="h-6 w-6 text-amber-600" />
        <h1 className="mt-3 text-2xl font-bold">Pawtrait Command Center</h1>
        <p className="mt-1 text-sm text-zinc-500">Acceso restringido al CEO.</p>

        <form
          action="/api/admin/login"
          method="POST"
          className="mt-6 space-y-4"
        >
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Password
            </span>
            <input
              type="password"
              name="password"
              autoFocus
              required
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-amber-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>

          {error && (
            <p className="text-sm text-red-600">Password incorrecto.</p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-zinc-900 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900"
          >
            Entrar
          </button>
        </form>

        <p className="mt-6 text-xs text-zinc-400">
          Define <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">ADMIN_PASSWORD</code> en{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">.env.local</code>.
        </p>
      </div>
    </div>
  );
}
