"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { brandBySlug } from "@/lib/brands";

const studioName = process.env.NEXT_PUBLIC_STUDIO_NAME ?? "Aguirre Studio";

export function Footer() {
  const pathname = usePathname();
  const brandSlug = pathname?.match(/^\/b\/([^/]+)/)?.[1];
  const brand = brandSlug ? brandBySlug(brandSlug) : null;
  const displayName = brand?.name ?? studioName;
  const tagline = brand?.footerTagline ?? "Motor multi-marca de e-commerce.";
  const shopHref = brand ? `/b/${brand.slug}/shop` : "/";

  return (
    <footer className="mt-16 border-t border-zinc-200 bg-zinc-50 py-10 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 sm:grid-cols-4 sm:px-6">
        <div>
          <h4 className="mb-3 font-semibold text-zinc-900 dark:text-white">{displayName}</h4>
          <p>{tagline}</p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-zinc-900 dark:text-white">Tienda</h4>
          <ul className="space-y-1">
            <li><Link href={shopHref}>Todos los productos</Link></li>
            {brand?.niches.slice(0, 3).map((n) => (
              <li key={n.slug}>
                <Link href={`/b/${brand.slug}/shop?niche=${n.slug}`}>{n.name}</Link>
              </li>
            ))}
            {!brand && <li><Link href="/">Ver todas las marcas</Link></li>}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-zinc-900 dark:text-white">Soporte</h4>
          <ul className="space-y-1">
            <li>Envíos y devoluciones</li>
            <li>Guía de tallas</li>
            <li>Contacto</li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-zinc-900 dark:text-white">Legal</h4>
          <ul className="space-y-1">
            <li>Términos</li>
            <li>Privacidad</li>
            <li>Cookies</li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-6xl px-4 text-xs sm:px-6">
        © {new Date().getFullYear()} {studioName}. Producto fabricado bajo demanda en Europa.
      </div>
    </footer>
  );
}
