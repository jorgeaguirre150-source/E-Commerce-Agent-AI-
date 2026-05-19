import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { brands } from "@/lib/brands";
import { productsByBrand } from "@/lib/products";

const studioName = process.env.NEXT_PUBLIC_STUDIO_NAME ?? "Aguirre Studio";

export const metadata = {
  title: `${studioName} — Marcas de nicho construidas para escalar`,
  description:
    "Laboratorio de micro-marcas digitales. Cada marca opera de forma independiente con su propio diseño, productos y métricas — todas sobre un único motor de e-commerce.",
};

export default function StudioHomePage() {
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-zinc-50 via-white to-amber-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 text-xs font-semibold text-white dark:bg-white dark:text-zinc-900">
            <Sparkles className="h-3 w-3" /> {brands.length} marcas activas · {productsTotal()} SKUs
          </span>
          <h1 className="mt-4 text-5xl font-bold leading-tight tracking-tight sm:text-6xl md:text-7xl">
            {studioName}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            Laboratorio de micro-marcas digitales. Cada marca opera con su propio diseño,
            catálogo y embudo — todas montadas sobre un único motor de e-commerce que
            permite lanzar una nueva marca en menos de un día.
          </p>
        </div>
      </section>

      {/* BRANDS GRID */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Marcas en cartera</h2>
          <Link
            href="/admin"
            className="text-sm font-medium text-zinc-700 hover:underline dark:text-zinc-300"
          >
            Command Center →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {brands.map((b) => {
            const skuCount = productsByBrand(b.slug).length;
            return (
              <Link
                key={b.slug}
                href={`/b/${b.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 transition hover:border-zinc-900 hover:shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-white"
              >
                <div className="flex flex-col gap-5 sm:flex-row">
                  <div
                    className="relative h-32 w-full flex-shrink-0 overflow-hidden rounded-xl sm:h-32 sm:w-32"
                    style={{ backgroundColor: b.palette.primaryHex }}
                  >
                    <Image
                      src={b.heroImage}
                      alt={b.name}
                      fill
                      sizes="128px"
                      className="object-cover opacity-90"
                      unoptimized
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="text-xs uppercase tracking-widest text-zinc-500">
                      {skuCount} SKU · {b.niches.length} nichos
                    </div>
                    <h3 className="mt-1 text-2xl font-bold">{b.name}</h3>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {b.tagline}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-zinc-900 dark:text-white">
                      Visitar tienda <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* WHAT IS IT */}
      <section className="bg-zinc-50 py-20 dark:bg-zinc-900">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight">¿Por qué multi-marca?</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Un motor, infinitas marcas",
                text: "Catálogo, checkout, tracking y admin compartidos. Lanzar una marca nueva es añadir un fichero de configuración.",
              },
              {
                title: "Métricas separadas o agregadas",
                text: "El Command Center calcula KPIs por marca o todos juntos. Detecta qué nicho convierte mejor y duplica.",
              },
              {
                title: "Una sola caja",
                text: "Todas las ventas pasan por la misma cuenta Stripe. Toda la producción por el mismo Printful. Cero overhead.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-xl bg-white p-6 shadow-sm dark:bg-zinc-950"
              >
                <h3 className="font-semibold">{card.title}</h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {card.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function productsTotal(): number {
  return brands.reduce((s, b) => s + productsByBrand(b.slug).length, 0);
}
