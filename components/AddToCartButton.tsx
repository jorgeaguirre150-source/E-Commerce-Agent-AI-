"use client";

import { useCart } from "@/store/cart";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";

export function AddToCartButton({ product }: { product: Product }) {
  const add = useCart((s) => s.add);

  return (
    <button
      onClick={() => {
        add({
          slug: product.slug,
          name: product.name,
          priceCents: product.priceCents,
          imageUrl: product.imageUrl,
        });
        // Fire-and-forget funnel event (the server route handles the session id).
        fetch("/api/track", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            event: "add_to_cart",
            productSlug: product.slug,
            valueCents: product.priceCents,
          }),
        }).catch(() => {});
      }}
      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
    >
      <ShoppingBag className="h-4 w-4" />
      Añadir al carrito
    </button>
  );
}
