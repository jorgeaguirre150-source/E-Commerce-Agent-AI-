"use client";

import Link from "next/link";
import { ShoppingBag, PawPrint } from "lucide-react";
import { useCart } from "@/store/cart";
import { useEffect, useState } from "react";

export function Header() {
  const count = useCart((s) => s.count());
  const toggleDrawer = useCart((s) => s.toggleDrawer);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <PawPrint className="h-5 w-5 text-amber-600" />
          <span>Pawtrait Club</span>
        </Link>
        <nav className="hidden gap-6 text-sm font-medium text-zinc-700 sm:flex dark:text-zinc-300">
          <Link href="/shop" className="hover:text-zinc-950 dark:hover:text-white">
            Tienda
          </Link>
          <Link href="/shop?breed=border-collie" className="hover:text-zinc-950 dark:hover:text-white">
            Border Collie
          </Link>
          <Link href="/shop?breed=galgo-espanol" className="hover:text-zinc-950 dark:hover:text-white">
            Galgo
          </Link>
          <Link href="/shop?breed=bichon-maltes" className="hover:text-zinc-950 dark:hover:text-white">
            Maltés
          </Link>
          <Link href="/shop?breed=schnauzer-mini" className="hover:text-zinc-950 dark:hover:text-white">
            Schnauzer
          </Link>
        </nav>
        <button
          onClick={toggleDrawer}
          className="relative inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-white"
          aria-label="Abrir carrito"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Carrito</span>
          {mounted && count > 0 && (
            <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-600 px-1.5 text-xs font-semibold text-white">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
