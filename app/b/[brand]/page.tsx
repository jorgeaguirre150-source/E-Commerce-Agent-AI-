import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Truck, Sparkles, Heart } from "lucide-react";
import { brandBySlug } from "@/lib/brands";
import { productsByBrand } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string }>;
}): Promise<Metadata> {
  const { brand } = await params;
  const b = brandBySlug(brand);
  if (!b) return { title: "Marca no encontrada" };
  return {
    title: `${b.name} — ${b.tagline}`,
    description: b.description,
  };
}

export default async function BrandHomePage({
  params,
}: {
  params: Promise<{ brand: string }>;
}) {
  const { brand } = await params;
  const b = brandBySlug(brand);
  if (!b) notFound();

  const featured = productsByBrand(brand).slice(0, 8);

  return (
    <div>
      {/* HERO */}
      <section
        className={`relative overflow-hidden bg-gradient-to-br ${b.palette.heroFrom} via-white ${b.palette.heroTo} dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-900`}
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
          <div className="flex flex-col justify-center">
            <span
              className="inline-flex w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-white"
              style={{ backgroundColor: b.palette.primaryHex }}
            >
              <Sparkles className="h-3 w-3" /> {b.hero.eyebrow}
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl">
              {b.hero.title}
              <br />
              <span style={{ color: b.palette.primaryHex }}>{b.hero.titleAccent}</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-zinc-600 dark:text-zinc-400">
              {b.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/b/${b.slug}/shop`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                {b.hero.ctaShop} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/b/${b.slug}/shop?niche=${b.niches[0]?.slug ?? ""}`}
                className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold transition hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-white"
              >
                {b.hero.ctaExplore}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {b.trustBadges.map((badge, i) => (
                <span key={badge} className="inline-flex items-center gap-1">
                  {i === 0 ? <Truck className="h-4 w-4" /> :
                   i === 1 ? <Sparkles className="h-4 w-4" /> :
                             <Heart className="h-4 w-4" />}
                  {badge}
                </span>
              ))}
            </div>
          </div>
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl shadow-xl">
            <Image
              src={b.heroImage}
              alt={`${b.name} hero`}
              fill
              priority
              className="object-cover"
              unoptimized
            />
          </div>
        </div>
      </section>

      {/* NICHE QUICK NAV */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="mb-6 text-2xl font-bold">Encuentra tu nicho</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {b.niches.map((n) => (
            <Link
              key={n.slug}
              href={`/b/${b.slug}/shop?niche=${n.slug}`}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-6 text-center font-medium transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
              style={{ borderColor: undefined }}
            >
              {n.name}
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Más vendidos esta semana</h2>
          <Link
            href={`/b/${b.slug}/shop`}
            className="text-sm font-medium hover:underline"
            style={{ color: b.palette.primaryHex }}
          >
            Ver todo
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* WHY */}
      <section className="bg-zinc-50 py-16 dark:bg-zinc-900">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-3 sm:px-6">
          {[
            { title: "Hecho bajo demanda", text: "Cero stock, cero desperdicio. Solo producimos lo que se vende." },
            { title: "Hecho en Europa", text: "Producción y envío desde la UE. Reduce huella y tiempo de entrega." },
            { title: "Diseños exclusivos", text: "Arte generado y refinado a mano. No los verás en otra tienda." },
          ].map((c) => (
            <div key={c.title} className="rounded-xl bg-white p-6 shadow-sm dark:bg-zinc-950">
              <h3 className="mb-2 font-semibold">{c.title}</h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{c.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
