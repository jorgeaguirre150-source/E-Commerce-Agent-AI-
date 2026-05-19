/**
 * Product catalog — multi-brand.
 *
 * Every product belongs to exactly ONE brand (brandSlug) and ONE niche within
 * that brand (nicheSlug). The brand's niche list lives in lib/brands.ts.
 *
 * Prices are stored as integer eurocents to avoid float errors.
 *
 * To add products:
 *   1. Append entries below with the right brandSlug + nicheSlug.
 *   2. (Optional) Drop SVG mockups at /public/products/<brandSlug>/<slug>.svg
 *      or use the generator at scripts/gen-placeholders.cjs.
 */

export type ProductType = "tee" | "hoodie" | "mug" | "poster";

export interface Product {
  slug: string;
  brandSlug: string;
  nicheSlug: string;
  nicheName: string;
  name: string;
  type: ProductType;
  description: string;
  priceCents: number;
  cogsCents: number;
  imageUrl: string;
  active: boolean;
}

export const seedVersion = 2;

export const products: Product[] = [
  // ======================================================================
  // PAWTRAIT CLUB
  // ======================================================================
  // ---------- BORDER COLLIE ----------
  {
    slug: "border-collie-watercolor-tee",
    brandSlug: "pawtrait-club",
    nicheSlug: "border-collie",
    nicheName: "Border Collie",
    name: "Camiseta Retrato Border Collie — Acuarela",
    type: "tee",
    description:
      "Camiseta unisex 100% algodón orgánico con retrato acuarela exclusivo de Border Collie. Tinta DTG resistente a lavados. Envío desde Europa en 3-5 días.",
    priceCents: 2999,
    cogsCents: 1050,
    imageUrl: "/products/border-collie-watercolor-tee.svg",
    active: true,
  },
  {
    slug: "border-collie-line-art-hoodie",
    brandSlug: "pawtrait-club",
    nicheSlug: "border-collie",
    nicheName: "Border Collie",
    name: "Sudadera Border Collie — Line Art",
    type: "hoodie",
    description:
      "Sudadera premium 380gsm con line art minimalista. Diseñada para dueños que viven por su Border Collie. Tallas XS a 3XL.",
    priceCents: 4499,
    cogsCents: 1980,
    imageUrl: "/products/border-collie-line-art-hoodie.svg",
    active: true,
  },
  {
    slug: "border-collie-royal-mug",
    brandSlug: "pawtrait-club",
    nicheSlug: "border-collie",
    nicheName: "Border Collie",
    name: "Taza Border Collie — Retrato Real",
    type: "mug",
    description:
      "Taza cerámica 330ml con tu Border Collie como noble del siglo XVII. Impresión sublimada apta para microondas y lavavajillas.",
    priceCents: 1699,
    cogsCents: 520,
    imageUrl: "/products/border-collie-royal-mug.svg",
    active: true,
  },
  {
    slug: "border-collie-pop-poster",
    brandSlug: "pawtrait-club",
    nicheSlug: "border-collie",
    nicheName: "Border Collie",
    name: "Póster Border Collie A3 — Pop Art",
    type: "poster",
    description:
      "Póster mate A3 (297×420mm) con diseño pop art 4 colores. Papel premium 200gsm. Sin marco.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/border-collie-pop-poster.svg",
    active: true,
  },

  // ---------- GALGO ESPAÑOL ----------
  {
    slug: "galgo-watercolor-tee",
    brandSlug: "pawtrait-club",
    nicheSlug: "galgo-espanol",
    nicheName: "Galgo Español",
    name: "Camiseta Galgo Español — Acuarela",
    type: "tee",
    description:
      "Homenaje en acuarela a la elegancia del Galgo Español. Camiseta orgánica con tacto premium. 100% beneficio para el dueño con corazón galguero.",
    priceCents: 2999,
    cogsCents: 1050,
    imageUrl: "/products/galgo-watercolor-tee.svg",
    active: true,
  },
  {
    slug: "galgo-line-art-hoodie",
    brandSlug: "pawtrait-club",
    nicheSlug: "galgo-espanol",
    nicheName: "Galgo Español",
    name: "Sudadera Galgo — Line Art",
    type: "hoodie",
    description:
      "Sudadera 380gsm con line art exclusivo del Galgo Español. Para los que entienden que un galgo en el sofá es felicidad pura.",
    priceCents: 4499,
    cogsCents: 1980,
    imageUrl: "/products/galgo-line-art-hoodie.svg",
    active: true,
  },
  {
    slug: "galgo-royal-mug",
    brandSlug: "pawtrait-club",
    nicheSlug: "galgo-espanol",
    nicheName: "Galgo Español",
    name: "Taza Galgo — Retrato Real",
    type: "mug",
    description:
      "Taza cerámica 330ml con tu Galgo como aristócrata. Detalle dorado en asa. Lavavajillas y microondas OK.",
    priceCents: 1699,
    cogsCents: 520,
    imageUrl: "/products/galgo-royal-mug.svg",
    active: true,
  },
  {
    slug: "galgo-pop-poster",
    brandSlug: "pawtrait-club",
    nicheSlug: "galgo-espanol",
    nicheName: "Galgo Español",
    name: "Póster Galgo A3 — Pop Art",
    type: "poster",
    description:
      "Diseño pop art en 4 colores celebrando al Galgo. Papel mate premium 200gsm. Ideal salón o pasillo.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/galgo-pop-poster.svg",
    active: true,
  },

  // ---------- BICHÓN MALTÉS ----------
  {
    slug: "maltes-watercolor-tee",
    brandSlug: "pawtrait-club",
    nicheSlug: "bichon-maltes",
    nicheName: "Bichón Maltés",
    name: "Camiseta Bichón Maltés — Acuarela",
    type: "tee",
    description:
      "Acuarela suave que captura toda la nobleza pequeña de un Maltés. Algodón orgánico, tacto premium.",
    priceCents: 2999,
    cogsCents: 1050,
    imageUrl: "/products/maltes-watercolor-tee.svg",
    active: true,
  },
  {
    slug: "maltes-line-art-hoodie",
    brandSlug: "pawtrait-club",
    nicheSlug: "bichon-maltes",
    nicheName: "Bichón Maltés",
    name: "Sudadera Maltés — Line Art",
    type: "hoodie",
    description:
      "Sudadera 380gsm con line art minimalista. Para quien sabe que un Maltés es la mejor decisión de su vida.",
    priceCents: 4499,
    cogsCents: 1980,
    imageUrl: "/products/maltes-line-art-hoodie.svg",
    active: true,
  },
  {
    slug: "maltes-royal-mug",
    brandSlug: "pawtrait-club",
    nicheSlug: "bichon-maltes",
    nicheName: "Bichón Maltés",
    name: "Taza Maltés — Retrato Real",
    type: "mug",
    description:
      "Tu Maltés convertido en monarca. Taza cerámica 330ml, sublimación duradera.",
    priceCents: 1699,
    cogsCents: 520,
    imageUrl: "/products/maltes-royal-mug.svg",
    active: true,
  },
  {
    slug: "maltes-pop-poster",
    brandSlug: "pawtrait-club",
    nicheSlug: "bichon-maltes",
    nicheName: "Bichón Maltés",
    name: "Póster Maltés A3 — Pop Art",
    type: "poster",
    description:
      "Estilo pop art vibrante para el Maltés más fotogénico. Papel mate 200gsm A3.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/maltes-pop-poster.svg",
    active: true,
  },

  // ---------- SCHNAUZER MINI ----------
  {
    slug: "schnauzer-watercolor-tee",
    brandSlug: "pawtrait-club",
    nicheSlug: "schnauzer-mini",
    nicheName: "Schnauzer Mini",
    name: "Camiseta Schnauzer Mini — Acuarela",
    type: "tee",
    description:
      "Acuarela exclusiva celebrando la barba más icónica del mundo perruno. 100% algodón orgánico.",
    priceCents: 2999,
    cogsCents: 1050,
    imageUrl: "/products/schnauzer-watercolor-tee.svg",
    active: true,
  },
  {
    slug: "schnauzer-line-art-hoodie",
    brandSlug: "pawtrait-club",
    nicheSlug: "schnauzer-mini",
    nicheName: "Schnauzer Mini",
    name: "Sudadera Schnauzer Mini — Line Art",
    type: "hoodie",
    description:
      "Sudadera premium 380gsm con line art exclusivo. Para los amantes de la cejas más expresivas del barrio.",
    priceCents: 4499,
    cogsCents: 1980,
    imageUrl: "/products/schnauzer-line-art-hoodie.svg",
    active: true,
  },
  {
    slug: "schnauzer-royal-mug",
    brandSlug: "pawtrait-club",
    nicheSlug: "schnauzer-mini",
    nicheName: "Schnauzer Mini",
    name: "Taza Schnauzer Mini — Retrato Real",
    type: "mug",
    description:
      "Tu Schnauzer en versión nobleza barroca. Taza cerámica 330ml, sublimación duradera.",
    priceCents: 1699,
    cogsCents: 520,
    imageUrl: "/products/schnauzer-royal-mug.svg",
    active: true,
  },
  {
    slug: "schnauzer-pop-poster",
    brandSlug: "pawtrait-club",
    nicheSlug: "schnauzer-mini",
    nicheName: "Schnauzer Mini",
    name: "Póster Schnauzer Mini A3 — Pop Art",
    type: "poster",
    description:
      "Pop art 4 colores con la silueta más icónica. Papel mate 200gsm. A3 sin marco.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/schnauzer-pop-poster.svg",
    active: true,
  },

  // ======================================================================
  // CAFÉ SOLO (Coffee snobs / specialty coffee lovers)
  // ======================================================================
  {
    slug: "espresso-doppio-tee",
    brandSlug: "cafe-solo",
    nicheSlug: "espresso",
    nicheName: "Espresso",
    name: "Camiseta Espresso Doppio — 9 bar",
    type: "tee",
    description:
      "Camiseta unisex algodón orgánico con tipografía técnica '9 bar · 25s · 36g'. Para quien sabe que un buen espresso se mide, no se improvisa.",
    priceCents: 2999,
    cogsCents: 1050,
    imageUrl: "/products/cafe-solo/espresso-doppio-tee.svg",
    active: true,
  },
  {
    slug: "v60-snob-tee",
    brandSlug: "cafe-solo",
    nicheSlug: "v60",
    nicheName: "V60",
    name: "Camiseta V60 Snob",
    type: "tee",
    description:
      "Camiseta para el ritual matutino. Diseño minimal del filtro V60. Algodón orgánico, corte unisex.",
    priceCents: 2999,
    cogsCents: 1050,
    imageUrl: "/products/cafe-solo/v60-snob-tee.svg",
    active: true,
  },
  {
    slug: "pour-over-hoodie",
    brandSlug: "cafe-solo",
    nicheSlug: "pour-over",
    nicheName: "Pour Over",
    name: "Sudadera Pour Over Ritual",
    type: "hoodie",
    description:
      "Sudadera premium 380gsm con ilustración técnica del proceso pour-over. Para la barra del café o el sábado lluvioso.",
    priceCents: 4499,
    cogsCents: 1980,
    imageUrl: "/products/cafe-solo/pour-over-hoodie.svg",
    active: true,
  },
  {
    slug: "aeropress-master-mug",
    brandSlug: "cafe-solo",
    nicheSlug: "aeropress",
    nicheName: "AeroPress",
    name: "Taza AeroPress Master",
    type: "mug",
    description:
      "Taza cerámica 330ml con receta AeroPress impresa por dentro. Recordatorio diario de tu ritual.",
    priceCents: 1699,
    cogsCents: 520,
    imageUrl: "/products/cafe-solo/aeropress-master-mug.svg",
    active: true,
  },
  {
    slug: "espresso-curve-mug",
    brandSlug: "cafe-solo",
    nicheSlug: "espresso",
    nicheName: "Espresso",
    name: "Taza Espresso Extraction Curve",
    type: "mug",
    description:
      "La curva de extracción perfecta como obra de arte. Taza cerámica 330ml, sublimación duradera.",
    priceCents: 1699,
    cogsCents: 520,
    imageUrl: "/products/cafe-solo/espresso-curve-mug.svg",
    active: true,
  },
  {
    slug: "brewing-methods-poster",
    brandSlug: "cafe-solo",
    nicheSlug: "v60",
    nicheName: "V60",
    name: "Póster Brewing Methods A3",
    type: "poster",
    description:
      "Mural técnico con 9 métodos de extracción: V60, Chemex, AeroPress, French Press, Espresso, Moka, Cold Brew, Siphon, Phin. Papel mate 200gsm.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/cafe-solo/brewing-methods-poster.svg",
    active: true,
  },
];

// ----------------------------------------------------------------------
// Query helpers
// ----------------------------------------------------------------------

export function productBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function productsByBrand(brandSlug: string): Product[] {
  return products.filter((p) => p.brandSlug === brandSlug && p.active);
}

export function productsByBrandAndNiche(
  brandSlug: string,
  nicheSlug: string,
): Product[] {
  return products.filter(
    (p) => p.brandSlug === brandSlug && p.nicheSlug === nicheSlug && p.active,
  );
}

// Backward-compat exports used by legacy code paths.
// `breeds` is kept as a Pawtrait-only view; new code should use brand.niches.
export const breeds = Array.from(
  new Map(
    products
      .filter((p) => p.brandSlug === "pawtrait-club")
      .map((p) => [p.nicheSlug, { name: p.nicheName, slug: p.nicheSlug }]),
  ).values(),
);

export function productsByBreed(breedSlug: string): Product[] {
  return productsByBrandAndNiche("pawtrait-club", breedSlug);
}
