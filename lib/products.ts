/**
 * Pawtrait Club — Product catalog (seed data).
 *
 * Prices are stored as integer eurocents to avoid floating-point errors.
 * `cogsCents` is the supplier cost (Printful). Used to compute real margin
 * in the admin dashboard and to detect listings that go underwater after
 * fees and refunds.
 *
 * To add a new product:
 *   1. Append an entry below.
 *   2. Bump the version in seedVersion if you want re-seed on next boot.
 *   3. (Optional) Upload a higher-quality image to /public/products/.
 */

export type ProductType = "tee" | "hoodie" | "mug" | "poster";

export interface Product {
  slug: string;
  name: string;
  breed: string;
  breedSlug: string;
  type: ProductType;
  description: string;
  priceCents: number;
  cogsCents: number;
  imageUrl: string;
  active: boolean;
}

export const seedVersion = 1;

export const products: Product[] = [
  // ------------------------------------------------------------------
  // BORDER COLLIE
  // ------------------------------------------------------------------
  {
    slug: "border-collie-watercolor-tee",
    name: "Camiseta Retrato Border Collie — Acuarela",
    breed: "Border Collie",
    breedSlug: "border-collie",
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
    name: "Sudadera Border Collie — Line Art",
    breed: "Border Collie",
    breedSlug: "border-collie",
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
    name: "Taza Border Collie — Retrato Real",
    breed: "Border Collie",
    breedSlug: "border-collie",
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
    name: "Póster Border Collie A3 — Pop Art",
    breed: "Border Collie",
    breedSlug: "border-collie",
    type: "poster",
    description:
      "Póster mate A3 (297×420mm) con diseño pop art 4 colores. Papel premium 200gsm. Sin marco.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/border-collie-pop-poster.svg",
    active: true,
  },

  // ------------------------------------------------------------------
  // GALGO ESPAÑOL
  // ------------------------------------------------------------------
  {
    slug: "galgo-watercolor-tee",
    name: "Camiseta Galgo Español — Acuarela",
    breed: "Galgo Español",
    breedSlug: "galgo-espanol",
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
    name: "Sudadera Galgo — Line Art",
    breed: "Galgo Español",
    breedSlug: "galgo-espanol",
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
    name: "Taza Galgo — Retrato Real",
    breed: "Galgo Español",
    breedSlug: "galgo-espanol",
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
    name: "Póster Galgo A3 — Pop Art",
    breed: "Galgo Español",
    breedSlug: "galgo-espanol",
    type: "poster",
    description:
      "Diseño pop art en 4 colores celebrando al Galgo. Papel mate premium 200gsm. Ideal salón o pasillo.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/galgo-pop-poster.svg",
    active: true,
  },

  // ------------------------------------------------------------------
  // BICHÓN MALTÉS
  // ------------------------------------------------------------------
  {
    slug: "maltes-watercolor-tee",
    name: "Camiseta Bichón Maltés — Acuarela",
    breed: "Bichón Maltés",
    breedSlug: "bichon-maltes",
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
    name: "Sudadera Maltés — Line Art",
    breed: "Bichón Maltés",
    breedSlug: "bichon-maltes",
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
    name: "Taza Maltés — Retrato Real",
    breed: "Bichón Maltés",
    breedSlug: "bichon-maltes",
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
    name: "Póster Maltés A3 — Pop Art",
    breed: "Bichón Maltés",
    breedSlug: "bichon-maltes",
    type: "poster",
    description:
      "Estilo pop art vibrante para el Maltés más fotogénico. Papel mate 200gsm A3.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/maltes-pop-poster.svg",
    active: true,
  },

  // ------------------------------------------------------------------
  // SCHNAUZER MINI
  // ------------------------------------------------------------------
  {
    slug: "schnauzer-watercolor-tee",
    name: "Camiseta Schnauzer Mini — Acuarela",
    breed: "Schnauzer Mini",
    breedSlug: "schnauzer-mini",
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
    name: "Sudadera Schnauzer Mini — Line Art",
    breed: "Schnauzer Mini",
    breedSlug: "schnauzer-mini",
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
    name: "Taza Schnauzer Mini — Retrato Real",
    breed: "Schnauzer Mini",
    breedSlug: "schnauzer-mini",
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
    name: "Póster Schnauzer Mini A3 — Pop Art",
    breed: "Schnauzer Mini",
    breedSlug: "schnauzer-mini",
    type: "poster",
    description:
      "Pop art 4 colores con la silueta más icónica. Papel mate 200gsm. A3 sin marco.",
    priceCents: 2299,
    cogsCents: 710,
    imageUrl: "/products/schnauzer-pop-poster.svg",
    active: true,
  },
];

export const breeds = Array.from(
  new Map(products.map((p) => [p.breedSlug, { name: p.breed, slug: p.breedSlug }])).values(),
);

export function productBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function productsByBreed(breedSlug: string): Product[] {
  return products.filter((p) => p.breedSlug === breedSlug && p.active);
}
