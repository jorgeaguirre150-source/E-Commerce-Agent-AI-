import { listOrders } from "@/lib/db";
import { brands, brandBySlug } from "@/lib/brands";
import { formatDate, formatEUR } from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pedidos" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const { brand: brandFilter } = await searchParams;
  const activeBrand = brandFilter ? brandBySlug(brandFilter) : null;
  const orders = listOrders(200, activeBrand?.slug);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Pedidos</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {orders.length} pedidos
          {activeBrand ? ` · ${activeBrand.name}` : " (todas las marcas)"}
        </p>
      </header>

      <div className="flex flex-wrap gap-2 text-xs">
        <Link href="/admin/orders" className={pill(!activeBrand)}>Todas</Link>
        {brands.map((b) => (
          <Link
            key={b.slug}
            href={`/admin/orders?brand=${b.slug}`}
            className={pill(activeBrand?.slug === b.slug)}
            style={activeBrand?.slug === b.slug ? { backgroundColor: b.palette.primaryHex, borderColor: b.palette.primaryHex } : undefined}
          >
            {b.name}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500 dark:bg-zinc-950">
            <tr>
              <th className="px-3 py-2">Pedido</th>
              <th className="px-3 py-2">Fecha</th>
              <th className="px-3 py-2">Marca</th>
              <th className="px-3 py-2">Cliente</th>
              <th className="px-3 py-2">Fuente</th>
              <th className="px-3 py-2 text-right">Total</th>
              <th className="px-3 py-2 text-right">Stripe fee</th>
              <th className="px-3 py-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-12 text-center text-zinc-500">
                  Aún no hay pedidos. Cuando llegue la primera venta aparecerá aquí en tiempo real.
                </td>
              </tr>
            )}
            {orders.map((o) => {
              const b = brandBySlug(o.brand_slug);
              return (
                <tr key={o.id} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-3 py-2 font-mono text-xs">{o.id}</td>
                  <td className="px-3 py-2 text-xs">{formatDate(o.created_at)}</td>
                  <td className="px-3 py-2">
                    <BrandBadge name={b?.name ?? o.brand_slug} color={b?.palette.primaryHex ?? "#71717a"} />
                  </td>
                  <td className="px-3 py-2">
                    <div>{o.customer_name ?? "—"}</div>
                    <div className="text-xs text-zinc-500">{o.customer_email ?? ""}</div>
                  </td>
                  <td className="px-3 py-2 text-xs">{o.source ?? "direct"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatEUR(o.total_cents)}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-zinc-500">{formatEUR(o.stripe_fee_cents)}</td>
                  <td className="px-3 py-2"><StatusBadge status={o.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function pill(active: boolean): string {
  return active
    ? "rounded-full bg-zinc-900 px-3 py-1.5 font-semibold text-white dark:bg-white dark:text-zinc-900"
    : "rounded-full border border-zinc-300 px-3 py-1.5 font-medium hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-white";
}

function BrandBadge({ name, color }: { name: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    fulfilled: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    refunded: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  };
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${cls[status] ?? cls.pending}`}>
      {status}
    </span>
  );
}
