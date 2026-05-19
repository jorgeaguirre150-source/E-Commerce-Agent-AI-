import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Truck, Sparkles, Heart } from "lucide-react";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

export default function HomePage() {
  const featured = products.slice(0, 8);

  return (
    <div>
      {/* -------- HERO -------- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-white to-zinc-50 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-900">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <Sparkles className="h-3 w-3" /> Nuevo · Edición Mayo 2026
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl">
              Retratos de tu raza,<br />
              <span className="text-amber-600">hechos arte.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-zinc-600 dark:text-zinc-400">
              Camisetas, sudaderas, tazas y pósters con diseños exclusivos por raza.
              Producción bajo demanda en Europa. Sin stock, sin desperdicio, listo en 3-5 días.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Ver la tienda <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop?breed=border-collie"
                className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold transition hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-white"
              >
                Explorar por raza
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1"><Truck className="h-4 w-4" /> Envío UE 3-5 días</span>
              <span className="inline-flex items-center gap-1"><Heart className="h-4 w-4" /> Diseños únicos</span>
              <span className="inline-flex items-center gap-1"><Sparkles className="h-4 w-4" /> Garantía 30 días</span>
            </div>
          </div>
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl shadow-xl">
            <Image
              src="/products/hero.svg"
              alt="Pawtrait Club retrato de raza"
              fill
              priority
              className="object-cover"
              unoptimized
            />
          </div>
        </div>
      </section>

      {/* -------- BREEDS QUICK NAV -------- */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="mb-6 text-2xl font-bold">Encuentra tu raza</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { name: "Border Collie", slug: "border-collie" },
            { name: "Galgo Español", slug: "galgo-espanol" },
            { name: "Bichón Maltés", slug: "bichon-maltes" },
            { name: "Schnauzer Mini", slug: "schnauzer-mini" },
          ].map((b) => (
            <Link
              key={b.slug}
              href={`/shop?breed=${b.slug}`}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-6 text-center font-medium transition hover:border-amber-600 hover:bg-amber-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            >
              {b.name}
            </Link>
          ))}
        </div>
      </section>

      {/* -------- FEATURED PRODUCTS -------- */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Más vendidos esta semana</h2>
          <Link href="/shop" className="text-sm font-medium text-amber-700 hover:underline dark:text-amber-400">
            Ver todo
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* -------- WHY -------- */}
      <section className="bg-zinc-50 py-16 dark:bg-zinc-900">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-3 sm:px-6">
          {[
            { title: "Hecho bajo demanda", text: "Cero stock, cero desperdicio. Solo producimos lo que se vende." },
            { title: "Hecho en Europa", text: "Producción y envío desde la UE. Reduce huella y tiempo de entrega." },
            { title: "Diseños exclusivos", text: "Arte generado por IA, refinado a mano. No los verás en otra tienda." },
          ].map((b) => (
            <div key={b.title} className="rounded-xl bg-white p-6 shadow-sm dark:bg-zinc-950">
              <h3 className="mb-2 font-semibold">{b.title}</h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{b.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
