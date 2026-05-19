import Link from "next/link";
import { notFound } from "next/navigation";
import { brandBySlug } from "@/lib/brands";
import { productsByBrand } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-static";

interface SearchParams {
  niche?: string;
  type?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string }>;
}) {
  const { brand } = await params;
  const b = brandBySlug(brand);
  return { title: b ? `${b.name} — Tienda` : "Tienda" };
}

export default async function BrandShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ brand: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { brand } = await params;
  const b = brandBySlug(brand);
  if (!b) notFound();

  const { niche, type } = await searchParams;
  const all = productsByBrand(brand);
  const filtered = all.filter((p) => {
    if (niche && p.nicheSlug !== niche) return false;
    if (type && p.type !== type) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <div className="text-xs uppercase tracking-widest text-zinc-500">
          {b.name}
        </div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Tienda</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {filtered.length} producto{filtered.length === 1 ? "" : "s"}
          {niche ? ` · ${b.niches.find((n) => n.slug === niche)?.name ?? niche}` : ""}
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2 text-xs">
        <Link href={`/b/${b.slug}/shop`} className={pill(!niche, b.palette.primaryHex)}>
          Todos los nichos
        </Link>
        {b.niches.map((n) => (
          <Link
            key={n.slug}
            href={`/b/${b.slug}/shop?niche=${n.slug}`}
            className={pill(niche === n.slug, b.palette.primaryHex)}
          >
            {n.name}
          </Link>
        ))}
      </div>

      <div className="mb-8 flex flex-wrap gap-2 text-xs">
        {[
          { name: "Todos", value: undefined },
          { name: b.typeLabels.tee ?? "Camisetas", value: "tee" },
          { name: b.typeLabels.hoodie ?? "Sudaderas", value: "hoodie" },
          { name: b.typeLabels.mug ?? "Tazas", value: "mug" },
          { name: b.typeLabels.poster ?? "Pósters", value: "poster" },
        ].map((t) => {
          const query: string[] = [];
          if (niche) query.push(`niche=${niche}`);
          if (t.value) query.push(`type=${t.value}`);
          const href = `/b/${b.slug}/shop${query.length ? "?" + query.join("&") : ""}`;
          return (
            <Link
              key={t.value ?? "all"}
              href={href}
              className={pill(type === t.value || (!type && !t.value), b.palette.primaryHex)}
            >
              {t.name}
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-12 text-center text-zinc-500 dark:border-zinc-700">
          No hay productos que coincidan con tus filtros.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function pill(active: boolean, hex: string): string {
  return active
    ? "rounded-full bg-zinc-900 px-4 py-1.5 font-semibold text-white dark:bg-white dark:text-zinc-900"
    : "rounded-full border border-zinc-300 px-4 py-1.5 font-medium text-zinc-700 hover:border-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-white";
}
