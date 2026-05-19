import { getKpis, revenueLastNDays, trafficSourcesLast30d, brandSummaries } from "@/lib/db";
import { formatEUR } from "@/lib/utils";
import { brands, brandBySlug } from "@/lib/brands";
import { Sparkline } from "@/components/admin/Sparkline";
import { KPICard } from "@/components/admin/KPICard";
import { ProgressBar } from "@/components/admin/ProgressBar";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const { brand: brandFilter } = await searchParams;
  const activeBrand = brandFilter ? brandBySlug(brandFilter) : null;

  const k = getKpis(activeBrand?.slug);
  const series = revenueLastNDays(14, activeBrand?.slug);
  const sources = trafficSourcesLast30d(activeBrand?.slug);
  const allBrandStats = brandSummaries();

  const monthGoal = 10_000_00; // 10.000 € objetivo Fase 1
  const monthProgressPct = Math.min(100, (k.revenue_mtd_cents / monthGoal) * 100);

  return (
    <div className="space-y-8">
      {/* Brand filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase tracking-wide text-zinc-500">Vista:</span>
        <BrandPill href="/admin" active={!activeBrand}>Todas las marcas</BrandPill>
        {brands.map((b) => (
          <BrandPill
            key={b.slug}
            href={`/admin?brand=${b.slug}`}
            active={activeBrand?.slug === b.slug}
            color={b.palette.primaryHex}
          >
            {b.name}
          </BrandPill>
        ))}
      </div>

      {/* Big number — caja del mes vs objetivo */}
      <section className="rounded-2xl border border-zinc-200 bg-gradient-to-br from-amber-50 to-white p-6 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="text-xs uppercase tracking-wide text-zinc-500">
              {activeBrand ? `${activeBrand.name} · ` : ""}Facturación del mes (MTD)
            </div>
            <div className="text-4xl font-bold">{formatEUR(k.revenue_mtd_cents)}</div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wide text-zinc-500">Objetivo Fase 1</div>
            <div className="text-lg font-semibold">{formatEUR(monthGoal)} / mes</div>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar pct={monthProgressPct} />
          <div className="mt-1 text-xs text-zinc-500">{monthProgressPct.toFixed(1)} % del objetivo</div>
        </div>
      </section>

      {/* KPIs */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard label="Caja hoy" value={formatEUR(k.revenue_today_cents)} sub={`${k.orders_today} pedidos`} />
        <KPICard label="AOV" value={formatEUR(k.aov_cents)} sub={`Histórico ${k.orders_all} pedidos`} />
        <KPICard
          label="Margen bruto"
          value={formatEUR(k.gross_margin_cents)}
          sub={`${k.gross_margin_pct} % sobre ventas`}
          tone={k.gross_margin_pct >= 40 ? "good" : k.gross_margin_pct >= 25 ? "warn" : "bad"}
        />
        <KPICard
          label="CVR hoy"
          value={`${k.cvr_today_pct} %`}
          sub={`${k.sessions_today} sesiones / ${k.orders_today} pedidos`}
        />
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard label="Pedidos pendientes" value={String(k.pending_orders)} sub="A enviar a proveedor" />
        <KPICard label="Pedidos fulfilled" value={String(k.fulfilled_orders)} sub="En tránsito / entregados" />
        <KPICard
          label="Incidencias abiertas"
          value={String(k.open_incidents)}
          sub="Refunds, supplier issues…"
          tone={k.open_incidents > 2 ? "bad" : "good"}
        />
        <KPICard
          label="Costes ocultos detectados"
          value={formatEUR(k.hidden_costs_cents)}
          sub="Erosión del margen"
          tone={k.hidden_costs_cents > 0 ? "warn" : "good"}
        />
      </section>

      {/* Multi-brand comparison (only when viewing aggregated) */}
      {!activeBrand && allBrandStats.length > 0 && (
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Comparativa por marca
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {allBrandStats.map((s) => {
              const b = brandBySlug(s.brand_slug);
              const name = b?.name ?? s.brand_slug;
              const color = b?.palette.primaryHex ?? "#71717a";
              return (
                <Link
                  key={s.brand_slug}
                  href={`/admin?brand=${s.brand_slug}`}
                  className="block rounded-xl border border-zinc-200 p-4 transition hover:border-zinc-900 dark:border-zinc-800 dark:hover:border-white"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-3 w-3 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-semibold">{name}</span>
                    </div>
                    <span className="text-xs text-zinc-500">{s.orders} pedidos</span>
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">
                    {formatEUR(s.revenue_cents)}
                  </div>
                  <div className="text-xs text-zinc-500">
                    {s.sessions_30d.toLocaleString("es-ES")} sesiones (30d)
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Revenue 14d */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Facturación últimos 14 días
          </h2>
          <div className="text-xs text-zinc-500">
            Total: {formatEUR(series.reduce((s, p) => s + p.revenue_cents, 0))}
          </div>
        </div>
        <Sparkline points={series.map((p) => p.revenue_cents)} labels={series.map((p) => p.day)} />
      </section>

      {/* Sources */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Fuentes de tráfico (últimos 30 días)
        </h2>
        {sources.length === 0 ? (
          <p className="text-sm text-zinc-500">Aún sin datos. Publica contenido para empezar a trackear.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th className="py-2">Fuente</th>
                <th className="py-2">Sesiones</th>
                <th className="py-2">Pedidos</th>
                <th className="py-2">Ingresos</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.source} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="py-2 font-medium">{s.source}</td>
                  <td className="py-2">{s.sessions}</td>
                  <td className="py-2">{s.orders}</td>
                  <td className="py-2">{formatEUR(s.revenue_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function BrandPill({
  href,
  active,
  color,
  children,
}: {
  href: string;
  active: boolean;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={
        active
          ? "rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-900"
          : "rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-white"
      }
      style={active && color ? { backgroundColor: color, borderColor: color } : undefined}
    >
      {children}
    </Link>
  );
}
