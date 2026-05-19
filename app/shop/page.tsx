import { products, breeds } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import Link from "next/link";

export const dynamic = "force-static";

interface SearchParams {
  breed?: string;
  type?: string;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const breed = params.breed?.toString();
  const type = params.type?.toString();

  const filtered = products.filter((p) => {
    if (!p.active) return false;
    if (breed && p.breedSlug !== breed) return false;
    if (type && p.type !== type) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Tienda</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {filtered.length} producto{filtered.length === 1 ? "" : "s"}
          {breed ? ` · raza ${breed.replace("-", " ")}` : ""}
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2 text-xs">
        <Link
          href="/shop"
          className={pill(!breed)}
        >
          Todas las razas
        </Link>
        {breeds.map((b) => (
          <Link
            key={b.slug}
            href={`/shop?breed=${b.slug}`}
            className={pill(breed === b.slug)}
          >
            {b.name}
          </Link>
        ))}
      </div>

      <div className="mb-8 flex flex-wrap gap-2 text-xs">
        {[
          { name: "Todos", value: undefined },
          { name: "Camisetas", value: "tee" },
          { name: "Sudaderas", value: "hoodie" },
          { name: "Tazas", value: "mug" },
          { name: "Pósters", value: "poster" },
        ].map((t) => (
          <Link
            key={t.value ?? "all"}
            href={
              t.value
                ? `/shop?${breed ? `breed=${breed}&` : ""}type=${t.value}`
                : `/shop${breed ? `?breed=${breed}` : ""}`
            }
            className={pill(type === t.value || (!type && !t.value))}
          >
            {t.name}
          </Link>
        ))}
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

function pill(active: boolean): string {
  return active
    ? "rounded-full bg-zinc-900 px-4 py-1.5 font-semibold text-white dark:bg-white dark:text-zinc-900"
    : "rounded-full border border-zinc-300 px-4 py-1.5 font-medium text-zinc-700 hover:border-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-white";
}
