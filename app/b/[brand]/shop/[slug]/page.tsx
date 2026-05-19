import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brandBySlug, brands } from "@/lib/brands";
import { products, productBySlug, productsByBrand } from "@/lib/products";
import { formatEUR } from "@/lib/utils";
import { AddToCartButton } from "@/components/AddToCartButton";
import { TrackProductView } from "@/components/TrackProductView";
import type { Metadata } from "next";

interface Params {
  brand: string;
  slug: string;
}

export function generateStaticParams() {
  return products.map((p) => ({ brand: p.brandSlug, slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { brand, slug } = await params;
  const b = brandBySlug(brand);
  const p = productBySlug(slug);
  if (!b || !p || p.brandSlug !== brand) return { title: "Producto no encontrado" };
  return {
    title: `${p.name} · ${b.name}`,
    description: p.description,
    openGraph: { images: [p.imageUrl], title: p.name, description: p.description },
  };
}

export default async function BrandProductDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { brand, slug } = await params;
  const b = brandBySlug(brand);
  const product = productBySlug(slug);
  if (!b || !product || product.brandSlug !== brand) notFound();

  const related = productsByBrand(brand)
    .filter((p) => p.nicheSlug === product.nicheSlug && p.slug !== product.slug)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <TrackProductView slug={product.slug} valueCents={product.priceCents} />

      <nav className="mb-6 text-xs text-zinc-500">
        <Link href="/" className="hover:underline">Studio</Link>
        <span className="mx-2">/</span>
        <Link href={`/b/${b.slug}`} className="hover:underline">{b.name}</Link>
        <span className="mx-2">/</span>
        <Link href={`/b/${b.slug}/shop`} className="hover:underline">Tienda</Link>
        <span className="mx-2">/</span>
        <Link href={`/b/${b.slug}/shop?niche=${product.nicheSlug}`} className="hover:underline">
          {product.nicheName}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-700 dark:text-zinc-300">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800">
          <Image src={product.imageUrl} alt={product.name} fill priority className="object-cover" unoptimized />
        </div>

        <div className="flex flex-col">
          <div
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: b.palette.primaryHex }}
          >
            {b.name} · {product.nicheName}
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{product.name}</h1>
          <div className="mt-4 text-3xl font-bold">{formatEUR(product.priceCents)}</div>
          <p className="mt-6 text-zinc-600 dark:text-zinc-400">{product.description}</p>

          <ul className="mt-6 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <li>· Fabricado bajo demanda en Europa.</li>
            <li>· Envío {b.shippingDays} tras producción (24-72h).</li>
            <li>· Garantía 30 días o devolución sin preguntas.</li>
            <li>· Diseño exclusivo {b.name}.</li>
          </ul>

          <div className="mt-8">
            <AddToCartButton product={product} />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl font-bold">Más de {product.nicheName}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <ProductMini
                key={p.slug}
                brand={b.slug}
                slug={p.slug}
                name={p.name}
                priceCents={p.priceCents}
                imageUrl={p.imageUrl}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductMini(props: {
  brand: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
}) {
  return (
    <Link
      href={`/b/${props.brand}/shop/${props.slug}`}
      className="group block overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800"
    >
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
