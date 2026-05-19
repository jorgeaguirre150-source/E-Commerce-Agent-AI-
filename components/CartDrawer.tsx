"use client";

import { useCart } from "@/store/cart";
import { formatEUR } from "@/lib/utils";
import Image from "next/image";
import { X, Trash2, Minus, Plus } from "lucide-react";
import { useState } from "react";

export function CartDrawer() {
  const { lines, drawerOpen, closeDrawer, setQty, remove, subtotalCents } = useCart();
  const [loading, setLoading] = useState(false);

  if (!drawerOpen) return null;

  async function checkout() {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ slug: l.slug, quantity: l.quantity })),
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error ?? "No se pudo iniciar el pago. Revisa la configuración de Stripe.");
      }
    } catch (e) {
      alert(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <button
        onClick={closeDrawer}
        className="flex-1 bg-black/40"
        aria-label="Cerrar"
      />
      <aside className="flex w-full max-w-md flex-col bg-white shadow-2xl dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <h2 className="text-lg font-semibold">Tu carrito</h2>
          <button onClick={closeDrawer} aria-label="Cerrar carrito">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lines.length === 0 ? (
            <p className="mt-12 text-center text-sm text-zinc-500">Tu carrito está vacío.</p>
          ) : (
            <ul className="space-y-4">
              {lines.map((l) => (
                <li key={l.slug} className="flex gap-3">
                  <div className="relative h-20 w-20 flex-none overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                    <Image src={l.imageUrl} alt={l.name} fill sizes="80px" className="object-cover" unoptimized />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="text-sm font-medium leading-tight">{l.name}</div>
                      <div className="text-sm text-zinc-500">{formatEUR(l.priceCents)}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-zinc-300 dark:border-zinc-700">
                        <button onClick={() => setQty(l.slug, l.quantity - 1)} className="px-2 py-1" aria-label="Quitar uno">
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-sm">{l.quantity}</span>
                        <button onClick={() => setQty(l.slug, l.quantity + 1)} className="px-2 py-1" aria-label="Añadir uno">
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button onClick={() => remove(l.slug)} className="text-zinc-400 hover:text-red-600" aria-label="Eliminar">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span>Subtotal</span>
            <span className="font-semibold">{formatEUR(subtotalCents())}</span>
          </div>
          <p className="mb-3 text-xs text-zinc-500">
            Envío e impuestos calculados en el checkout.
          </p>
          <button
            disabled={loading || lines.length === 0}
            onClick={checkout}
            className="w-full rounded-full bg-amber-600 py-3 text-sm font-semibold text-white transition hover:bg-amber-500 disabled:opacity-50"
          >
            {loading ? "Redirigiendo..." : "Ir a pagar"}
          </button>
        </div>
      </aside>
    </div>
  );
}
