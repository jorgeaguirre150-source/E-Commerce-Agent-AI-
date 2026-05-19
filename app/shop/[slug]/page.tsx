import Image from "next/image";
import { notFound } from "next/navigation";
import { products, productBySlug } from "@/lib/products";
import { formatEUR } from "@/lib/utils";
import { AddToCartButton } from "@/components/AddToCartButton";
import { TrackProductView } from "@/components/TrackProductView";
import type { Metadata } from "next";
import Link from "next/link";

interface Params { slug: string }

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return { title: "Producto no encontrado" };
  return {
    title: p.name,
    description: p.description,
    openGraph: { images: [p.imageUrl], title: p.name, description: p.description },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const product = productBySlug(slug);
  if (!product) notFound();

  const related = products
    .filter((p) => p.breedSlug === product.breedSlug && p.slug !== product.slug)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <TrackProductView slug={product.slug} valueCents={product.priceCents} />

      <nav className="mb-6 text-xs text-zinc-500">
        <Link href="/shop" className="hover:underline">Tienda</Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?breed=${product.breedSlug}`} className="hover:underline">
          {product.breed}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-700 dark:text-zinc-300">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800">
          <Image src={product.imageUrl} alt={product.name} fill priority className="object-cover" unoptimized />
        </div>

        <div className="flex flex-col">
          <div className="text-xs font-semibold uppercase tracking-wide text-amber-600">
            {product.breed}
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{product.name}</h1>
          <div className="mt-4 text-3xl font-bold">{formatEUR(product.priceCents)}</div>
          <p className="mt-6 text-zinc-600 dark:text-zinc-400">{product.description}</p>

          <ul className="mt-6 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <li>· Fabricado bajo demanda en Europa.</li>
            <li>· Envío 3-5 días tras producción (24-72h).</li>
            <li>· Garantía 30 días o devolución sin preguntas.</li>
            <li>· Diseño exclusivo Pawtrait Club.</li>
          </ul>

          <div className="mt-8">
            <AddToCartButton product={product} />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl font-bold">Más para {product.breed}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <ProductMini key={p.slug} slug={p.slug} name={p.name} priceCents={p.priceCents} imageUrl={p.imageUrl} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductMini(props: { slug: string; name: string; priceCents: number; imageUrl: string }) {
  return (
    <Link href={`/shop/${props.slug}`} className="group block overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
      <div className="relative aspect-square bg-zinc-100 dark:bg-zinc-800">
        <Image src={props.imageUrl} alt={props.name} fill sizes="200px" className="object-cover transition group-hover:scale-105" unoptimized />
      </div>
      <div className="p-3">
        <div className="line-clamp-2 text-xs font-medium">{props.name}</div>
        <div className="mt-1 text-xs font-semibold">{formatEUR(props.priceCents)}</div>
      </div>
    </Link>
  );
}
