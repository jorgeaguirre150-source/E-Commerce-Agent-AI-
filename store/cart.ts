"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  slug: string;
  brandSlug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  drawerOpen: boolean;
  add: (line: Omit<CartLine, "quantity">, qty?: number) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  count: () => number;
  subtotalCents: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      drawerOpen: false,
      add: (line, qty = 1) =>
        set((s) => {
          const idx = s.lines.findIndex((l) => l.slug === line.slug);
          if (idx >= 0) {
            const lines = [...s.lines];
            lines[idx] = { ...lines[idx], quantity: lines[idx].quantity + qty };
            return { lines, drawerOpen: true };
          }
          return { lines: [...s.lines, { ...line, quantity: qty }], drawerOpen: true };
        }),
      remove: (slug) => set((s) => ({ lines: s.lines.filter((l) => l.slug !== slug) })),
      setQty: (slug, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.slug !== slug)
              : s.lines.map((l) => (l.slug === slug ? { ...l, quantity: qty } : l)),
        })),
      clear: () => set({ lines: [] }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
      toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),
      count: () => get().lines.reduce((n, l) => n + l.quantity, 0),
      subtotalCents: () =>
        get().lines.reduce((s, l) => s + l.priceCents * l.quantity, 0),
    }),
    {
      // Cache key bumped to v2 because CartLine schema changed (added brandSlug).
      name: "pawtrait-cart-v2",
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);
