"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, PawPrint } from "lucide-react";
import { useCart } from "@/store/cart";
import { useEffect, useState } from "react";
import { brandBySlug } from "@/lib/brands";

const studioName = process.env.NEXT_PUBLIC_STUDIO_NAME ?? "Aguirre Studio";

/**
 * Header is brand-aware: it reads the URL pathname and figures out which
 * brand context is active. Inside /b/<brand>/* it shows the brand name +
 * the brand's accent color and brand-scoped nav links. Outside, it shows
 * the umbrella studio name.
 */
export function Header() {
  const pathname = usePathname();
  const count = useCart((s) => s.count());
  const toggleDrawer = useCart((s) => s.toggleDrawer);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const brandSlug = matchBrand(pathname);
  const brand = brandSlug ? brandBySlug(brandSlug) : null;
  const accent = brand?.palette.primaryHex ?? "#18181b";

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href={brand ? `/b/${brand.slug}` : "/"}
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <PawPrint className="h-5 w-5" style={{ color: accent }} />
          <span>{brand?.name ?? studioName}</span>
        </Link>

        <nav className="hidden gap-6 text-sm font-medium text-zinc-700 sm:flex dark:text-zinc-300">
          {brand ? (
            <>
              <Link href={`/b/${brand.slug}/shop`} className="hover:text-zinc-950 dark:hover:text-white">
                Tienda
              </Link>
              {brand.niches.slice(0, 4).map((n) => (
                <Link
                  key={n.slug}
                  href={`/b/${brand.slug}/shop?niche=${n.slug}`}
                  className="hover:text-zinc-950 dark:hover:text-white"
                >
                  {n.name}
                </Link>
              ))}
            </>
          ) : (
            <>
              <Link href="/" className="hover:text-zinc-950 dark:hover:text-white">
                Marcas
              </Link>
              <Link href="/admin" className="hover:text-zinc-950 dark:hover:text-white">
                Command Center
              </Link>
            </>
          )}
        </nav>

        <button
          onClick={toggleDrawer}
          className="relative inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-white"
          aria-label="Abrir carrito"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Carrito</span>
          {mounted && count > 0 && (
            <span
              className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

function matchBrand(pathname: string | null): string | null {
  if (!pathname) return null;
  const m = pathname.match(/^\/b\/([^/]+)/);
  return m ? m[1] : null;
}
