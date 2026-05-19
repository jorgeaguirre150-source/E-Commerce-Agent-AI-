/* eslint-disable */
/**
 * Generate Café Solo SVG placeholders.
 * Run with: node scripts/gen-cafe-solo.cjs
 */
const fs = require("node:fs");
const path = require("node:path");

const outDir = path.join(process.cwd(), "public", "products", "cafe-solo");
fs.mkdirSync(outDir, { recursive: true });

// Coffee palette: deep espresso brown background, cream highlights.
const bg = "#1c1410";        // dark espresso
const accent = "#c19a6b";    // milk-foam tan
const fg = "#f5e9d4";        // cream
const muted = "#7c5c47";     // medium roast

function svg(slug, label, niche, glyph) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${muted}"/>
    </linearGradient>
    <pattern id="grain" x="0" y="0" width="3" height="3" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="0.4" fill="${fg}" opacity="0.05"/>
    </pattern>
  </defs>
  <rect width="600" height="600" fill="url(#g)"/>
  <rect width="600" height="600" fill="url(#grain)"/>

  <!-- Center glyph -->
  <g transform="translate(300,280)">${glyph}</g>

  <text x="50%" y="500" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="${fg}" font-style="italic" letter-spacing="2">${niche}</text>
  <text x="50%" y="540" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="14" fill="${accent}" font-weight="700" letter-spacing="6">${label}</text>
  <text x="50%" y="570" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="10" fill="${fg}" opacity="0.5" letter-spacing="8">CAFÉ SOLO</text>
</svg>`;
}

// Simple inline-SVG glyphs, all centered at origin (we translate them).
const tee = `<path d="M-100,-60 L-50,-100 L-20,-100 Q0,-70 20,-100 L50,-100 L100,-60 L120,-20 L80,0 L80,100 L-80,100 L-80,0 L-120,-20 Z" fill="${fg}" opacity="0.9"/>`;

const hoodie = `<path d="M-100,-40 L-50,-100 Q0,-110 50,-100 L100,-40 L120,-10 L80,10 L80,100 L-80,100 L-80,10 L-120,-10 Z M-25,-95 Q0,-70 25,-95 L25,-65 Q0,-50 -25,-65 Z" fill="${fg}" opacity="0.9"/>
<line x1="-40" y1="60" x2="-40" y2="100" stroke="${bg}" stroke-width="3"/>
<line x1="40" y1="60" x2="40" y2="100" stroke="${bg}" stroke-width="3"/>`;

const mug = `<path d="M-70,-70 L60,-70 L60,80 Q60,100 40,100 L-50,100 Q-70,100 -70,80 Z" fill="${fg}" opacity="0.9"/>
<path d="M60,-30 Q120,-30 120,30 Q120,90 60,90" stroke="${fg}" stroke-width="14" fill="none" opacity="0.9"/>
<path d="M-30,-90 q5,-15 -5,-25 M0,-90 q5,-15 -5,-25 M30,-90 q5,-15 -5,-25" stroke="${fg}" stroke-width="3" fill="none" opacity="0.6"/>`;

const poster = `<rect x="-90" y="-110" width="180" height="240" fill="${fg}" opacity="0.92" rx="4"/>
<rect x="-70" y="-90" width="140" height="160" fill="${bg}" opacity="0.7"/>
<text x="0" y="100" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="${bg}">No. 9</text>`;

const products = [
  ["espresso-doppio-tee",   "TEE",     "Espresso Doppio",     tee],
  ["v60-snob-tee",          "TEE",     "V60 Snob",            tee],
  ["pour-over-hoodie",      "HOODIE",  "Pour Over Ritual",    hoodie],
  ["aeropress-master-mug",  "MUG",     "AeroPress Master",    mug],
  ["espresso-curve-mug",    "MUG",     "Extraction Curve",    mug],
  ["brewing-methods-poster","POSTER",  "Brewing Methods",     poster],
];

for (const [slug, label, niche, glyph] of products) {
  fs.writeFileSync(path.join(outDir, `${slug}.svg`), svg(slug, label, niche, glyph));
}

// Hero image for the brand home.
const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <defs>
    <radialGradient id="hg" cx="0.5" cy="0.4" r="0.7">
      <stop offset="0%" stop-color="${muted}"/>
      <stop offset="60%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="#0a0604"/>
    </radialGradient>
  </defs>
  <rect width="800" height="800" fill="url(#hg)"/>
  <!-- Espresso cup top-down -->
  <circle cx="400" cy="380" r="180" fill="${bg}" stroke="${fg}" stroke-width="4" opacity="0.9"/>
  <circle cx="400" cy="380" r="150" fill="${accent}" opacity="0.7"/>
  <circle cx="400" cy="380" r="150" fill="url(#hg)" opacity="0.5"/>
  <ellipse cx="400" cy="380" rx="120" ry="20" fill="${fg}" opacity="0.4"/>
  <path d="M580,330 Q650,330 650,400 Q650,470 580,470" stroke="${fg}" stroke-width="10" fill="none" opacity="0.7"/>
  <text x="50%" y="680" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="40" fill="${fg}">Café Solo</text>
  <text x="50%" y="720" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="14" fill="${accent}" letter-spacing="8">SIN AZÚCAR · SIN LECHE · SIN PERDÓN</text>
</svg>`;
fs.writeFileSync(path.join(process.cwd(), "public", "products", "cafe-solo-hero.svg"), heroSvg);

console.log(`[gen-cafe-solo] wrote ${products.length + 1} SVGs`);
