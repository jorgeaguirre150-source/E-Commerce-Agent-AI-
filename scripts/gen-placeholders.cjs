/* eslint-disable */
/**
 * Generate local SVG placeholders for each product so the storefront never
 * depends on third-party CDNs (faster page loads, screenshot-friendly,
 * and works offline). Run with:  node scripts/gen-placeholders.cjs
 */
const fs = require("node:fs");
const path = require("node:path");

const outDir = path.join(process.cwd(), "public", "products");
fs.mkdirSync(outDir, { recursive: true });

const palette = {
  "border-collie":  ["#0f172a", "#fbbf24", "#fff"],
  "galgo-espanol":  ["#7c2d12", "#fde68a", "#fff"],
  "bichon-maltes":  ["#a16207", "#fef3c7", "#fff"],
  "schnauzer-mini": ["#1f2937", "#9ca3af", "#fff"],
};

const breedDisplay = {
  "border-collie":  "BORDER COLLIE",
  "galgo-espanol":  "GALGO",
  "bichon-maltes":  "MALTÉS",
  "schnauzer-mini": "SCHNAUZER",
};

const typeIcon = {
  tee:    { label: "TEE",     glyph: "M150 120 L300 200 L450 120 L500 300 L420 320 L420 480 L180 480 L180 320 L100 300 Z" },
  hoodie: { label: "HOODIE",  glyph: "M150 200 L250 130 L350 130 L450 200 L500 320 L420 340 L420 480 L180 480 L180 340 L100 320 Z M280 160 Q300 100 320 160 Z" },
  mug:    { label: "MUG",     glyph: "M180 180 L380 180 L380 460 Q380 480 360 480 L200 480 Q180 480 180 460 Z M380 240 Q450 240 450 320 Q450 400 380 400" },
  poster: { label: "POSTER",  glyph: "M180 120 L420 120 L420 480 L180 480 Z M220 160 L380 160 L380 280 L220 280 Z" },
};

const products = [
  ["border-collie-watercolor-tee", "border-collie", "tee"],
  ["border-collie-line-art-hoodie", "border-collie", "hoodie"],
  ["border-collie-royal-mug", "border-collie", "mug"],
  ["border-collie-pop-poster", "border-collie", "poster"],
  ["galgo-watercolor-tee", "galgo-espanol", "tee"],
  ["galgo-line-art-hoodie", "galgo-espanol", "hoodie"],
  ["galgo-royal-mug", "galgo-espanol", "mug"],
  ["galgo-pop-poster", "galgo-espanol", "poster"],
  ["maltes-watercolor-tee", "bichon-maltes", "tee"],
  ["maltes-line-art-hoodie", "bichon-maltes", "hoodie"],
  ["maltes-royal-mug", "bichon-maltes", "mug"],
  ["maltes-pop-poster", "bichon-maltes", "poster"],
  ["schnauzer-watercolor-tee", "schnauzer-mini", "tee"],
  ["schnauzer-line-art-hoodie", "schnauzer-mini", "hoodie"],
  ["schnauzer-royal-mug", "schnauzer-mini", "mug"],
  ["schnauzer-pop-poster", "schnauzer-mini", "poster"],
];

for (const [slug, breed, type] of products) {
  const [bg, accent, fg] = palette[breed];
  const { label, glyph } = typeIcon[type];
  const breedName = breedDisplay[breed];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
    <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${fg}" opacity="0.08"/>
    </pattern>
  </defs>
  <rect width="600" height="600" fill="url(#g)"/>
  <rect width="600" height="600" fill="url(#dots)"/>
  <circle cx="300" cy="290" r="160" fill="${fg}" opacity="0.08"/>
  <path d="${glyph}" fill="${fg}" opacity="0.92" transform="translate(0,0)"/>
  <text x="50%" y="540" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="22" fill="${fg}" font-weight="700" letter-spacing="3">${breedName}</text>
  <text x="50%" y="565" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="13" fill="${fg}" opacity="0.7" letter-spacing="6">${label}</text>
</svg>`;
  fs.writeFileSync(path.join(outDir, `${slug}.svg`), svg);
}

// Hero image used in the homepage banner.
const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <defs>
    <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="50%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#7c2d12"/>
    </linearGradient>
  </defs>
  <rect width="800" height="800" fill="url(#hg)"/>
  <circle cx="400" cy="380" r="220" fill="#fff" opacity="0.12"/>
  <circle cx="400" cy="380" r="150" fill="#fff" opacity="0.15"/>
  <path d="M280 320 q40 -60 120 -60 q80 0 120 60 q30 60 0 140 q-50 80 -120 80 q-70 0 -120 -80 q-30 -80 0 -140 Z" fill="#fff" opacity="0.9"/>
  <circle cx="350" cy="370" r="14" fill="#1f2937"/>
  <circle cx="450" cy="370" r="14" fill="#1f2937"/>
  <ellipse cx="400" cy="430" rx="24" ry="16" fill="#1f2937"/>
  <text x="50%" y="700" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="36" fill="#fff" font-weight="800" letter-spacing="4">PAWTRAIT CLUB</text>
  <text x="50%" y="740" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="16" fill="#fff" opacity="0.8" letter-spacing="6">RETRATOS POR RAZA</text>
</svg>`;
fs.writeFileSync(path.join(outDir, "hero.svg"), heroSvg);

console.log(`[gen-placeholders] wrote ${products.length + 1} SVGs to ${outDir}`);
