/**
 * Brand registry — the heart of the multi-tenant engine.
 *
 * Each brand is a fully self-contained micro-business: own palette, own copy,
 * own catalog (products are tagged with brandSlug), own metrics, own traffic
 * funnel. The codebase is brand-agnostic — drop a new file in this registry
 * and a new brand appears at /b/<slug> with its own storefront.
 *
 * To launch a new brand:
 *   1. Append a new entry below with a unique `slug`.
 *   2. Tag products in lib/products.ts with that slug.
 *   3. (Optional) Generate SVG placeholders in /public/products/<slug>/.
 *   4. Done — /b/<slug> is live next deploy.
 */

export interface Brand {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Hero copy shown on the brand home. */
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    ctaShop: string;
    ctaExplore: string;
  };
  /** Visual identity. CSS variables / Tailwind classes derived from these. */
  palette: {
    /** Primary brand color (used in Header logo, CTAs, badges). */
    primary: string;
    primaryHex: string;
    /** Accent / hover. */
    accent: string;
    accentHex: string;
    /** Background tint for hero. */
    heroFrom: string;
    heroTo: string;
    /** Dark variant base. */
    darkBg: string;
  };
  /** Sub-niches the brand operates in (used in shop filters + breed nav). */
  niches: Array<{ slug: string; name: string }>;
  /** Product type vocabulary — different brands use different language. */
  typeLabels: Record<string, string>;
  /** Trust signals shown on PDPs and homepage. */
  trustBadges: string[];
  /** Cuántos días estimados de envío. */
  shippingDays: string;
  /** Hero image path (under /public/). */
  heroImage: string;
  /** Footer copy. */
  footerTagline: string;
}

export const brands: Brand[] = [
  // ----------------------------------------------------------------------
  // BRAND 1 — PAWTRAIT CLUB
  // ----------------------------------------------------------------------
  {
    slug: "pawtrait-club",
    name: "Pawtrait Club",
    tagline: "Retratos de tu raza, hechos arte",
    description:
      "Camisetas, sudaderas, tazas y pósters con retratos exclusivos por raza. Producción bajo demanda en Europa.",
    hero: {
      eyebrow: "Edición Mayo 2026",
      title: "Retratos de tu raza,",
      titleAccent: "hechos arte.",
      subtitle:
        "Camisetas, sudaderas, tazas y pósters con diseños exclusivos por raza. Producción bajo demanda en Europa. Sin stock, sin desperdicio, listo en 3-5 días.",
      ctaShop: "Ver la tienda",
      ctaExplore: "Explorar por raza",
    },
    palette: {
      primary: "amber-600",
      primaryHex: "#d97706",
      accent: "amber-500",
      accentHex: "#f59e0b",
      heroFrom: "from-amber-50",
      heroTo: "to-zinc-50",
      darkBg: "from-zinc-900",
    },
    niches: [
      { slug: "border-collie", name: "Border Collie" },
      { slug: "galgo-espanol", name: "Galgo Español" },
      { slug: "bichon-maltes", name: "Bichón Maltés" },
      { slug: "schnauzer-mini", name: "Schnauzer Mini" },
    ],
    typeLabels: {
      tee: "Camisetas",
      hoodie: "Sudaderas",
      mug: "Tazas",
      poster: "Pósters",
    },
    trustBadges: ["Envío UE 3-5 días", "Diseños únicos", "Garantía 30 días"],
    shippingDays: "3-5 días",
    heroImage: "/products/hero.svg",
    footerTagline: "Retratos de tu raza, hechos arte. Envío UE en 3-5 días.",
  },

  // ----------------------------------------------------------------------
  // BRAND 2 — CAFÉ SOLO (coffee snobs / specialty coffee lovers)
  // ----------------------------------------------------------------------
  {
    slug: "cafe-solo",
    name: "Café Solo",
    tagline: "Para quien sabe que el café se toma SOLO.",
    description:
      "Camisetas, sudaderas, tazas y pósters para amantes del café de especialidad. Pour-over, espresso, V60, AeroPress.",
    hero: {
      eyebrow: "Drop · Mayo 2026",
      title: "El café se toma",
      titleAccent: "SOLO.",
      subtitle:
        "Merchandising para quienes pesan los granos, miden la temperatura del agua y juzgan en silencio a quien pide café con leche. Producción bajo demanda en Europa.",
      ctaShop: "Ver la colección",
      ctaExplore: "Explorar por método",
    },
    palette: {
      primary: "stone-700",
      primaryHex: "#44403c",
      accent: "amber-700",
      accentHex: "#b45309",
      heroFrom: "from-stone-100",
      heroTo: "to-amber-50",
      darkBg: "from-stone-950",
    },
    niches: [
      { slug: "espresso", name: "Espresso" },
      { slug: "pour-over", name: "Pour Over" },
      { slug: "aeropress", name: "AeroPress" },
      { slug: "v60", name: "V60" },
    ],
    typeLabels: {
      tee: "Camisetas",
      hoodie: "Sudaderas",
      mug: "Tazas",
      poster: "Pósters",
    },
    trustBadges: ["Envío UE 3-5 días", "Tinta resistente", "Garantía 30 días"],
    shippingDays: "3-5 días",
    heroImage: "/products/cafe-solo-hero.svg",
    footerTagline: "Para coffee snobs. Sin azúcar, sin leche, sin perdón.",
  },
];

export function brandBySlug(slug: string): Brand | undefined {
  return brands.find((b) => b.slug === slug);
}

export function brandSlugs(): string[] {
  return brands.map((b) => b.slug);
}

export const DEFAULT_BRAND_SLUG = "pawtrait-club";
