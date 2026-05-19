import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/products";
import { brandBySlug } from "@/lib/brands";
import { formatEUR } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const brand = brandBySlug(product.brandSlug);
  const accent = brand?.palette.primaryHex ?? "#d97706";

  return (
    <Link
      href={`/b/${product.brandSlug}/shop/${product.slug}`}
      className="group block overflow-hidden rounded-xl border border-zinc-200 bg-white transition hover:border-zinc-900 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-white"
    >
      <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width:768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
          unoptimized
        />
      </div>
      <div className="p-4">
        <div
          className="text-xs uppercase tracking-wide"
          style={{ color: accent }}
        >
          {product.nicheName}
        </div>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-zinc-900 dark:text-white">
          {product.name}
        </h3>
        <div className="mt-2 font-semibold text-zinc-900 dark:text-white">
          {formatEUR(product.priceCents)}
        </div>
      </div>
    </Link>
  );
}
