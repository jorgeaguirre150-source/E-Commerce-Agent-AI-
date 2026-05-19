/* eslint-disable */
/**
 * DEMO DATA SEEDER — local development only.
 *
 *   node scripts/seed-demo.cjs            # add demo data
 *   node scripts/seed-demo.cjs --reset    # wipe orders/traffic/funnel/incidents first
 *
 * Generates plausible orders, traffic and funnel events distributed over
 * the last 14 days, across BOTH demo brands (Pawtrait Club + Café Solo).
 */

const Database = require("better-sqlite3");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const RESET = process.argv.includes("--reset");

const file = path.join(process.cwd(), "data", "pawtrait.db");
fs.mkdirSync(path.dirname(file), { recursive: true });
const db = new Database(file);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// --- Schema (mirrors lib/db.ts) ---
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    slug TEXT PRIMARY KEY, name TEXT NOT NULL,
    brand_slug TEXT NOT NULL DEFAULT 'pawtrait-club',
    niche_slug TEXT NOT NULL DEFAULT '', niche_name TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL, description TEXT NOT NULL,
    price_cents INTEGER NOT NULL, cogs_cents INTEGER NOT NULL,
    image_url TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, stripe_session_id TEXT UNIQUE, stripe_payment_id TEXT,
    brand_slug TEXT NOT NULL DEFAULT 'pawtrait-club',
    customer_email TEXT, customer_name TEXT, shipping_country TEXT,
    subtotal_cents INTEGER NOT NULL, shipping_cents INTEGER NOT NULL DEFAULT 0,
    tax_cents INTEGER NOT NULL DEFAULT 0, stripe_fee_cents INTEGER NOT NULL DEFAULT 0,
    total_cents INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'EUR',
    status TEXT NOT NULL DEFAULT 'pending', source TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_slug TEXT NOT NULL,
    brand_slug TEXT NOT NULL DEFAULT 'pawtrait-club',
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL, price_cents INTEGER NOT NULL, cogs_cents INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS traffic_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT NOT NULL,
    brand_slug TEXT, path TEXT NOT NULL,
    referrer TEXT, source TEXT, user_agent TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS funnel_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT NOT NULL,
    brand_slug TEXT, event TEXT NOT NULL,
    product_slug TEXT, value_cents INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT REFERENCES orders(id),
    type TEXT NOT NULL, severity TEXT NOT NULL, note TEXT NOT NULL,
    cost_cents INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);

// Online migration for older data files (pre-v2): add brand_slug if missing.
function columnExists(table, col) {
  return db.prepare(`PRAGMA table_info(${table})`).all().some((r) => r.name === col);
}
const colChecks = [
  ["orders", "brand_slug", "NOT NULL DEFAULT 'pawtrait-club'"],
  ["order_items", "brand_slug", "NOT NULL DEFAULT 'pawtrait-club'"],
  ["traffic_events", "brand_slug", ""],
  ["funnel_events", "brand_slug", ""],
];
for (const [t, c, def] of colChecks) {
  if (!columnExists(t, c)) {
    db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} TEXT ${def}`);
  }
}

if (RESET) {
  db.exec(`
    DELETE FROM order_items;
    DELETE FROM orders;
    DELETE FROM traffic_events;
    DELETE FROM funnel_events;
    DELETE FROM incidents;
  `);
  console.log("[reset] wiped orders / traffic / funnel / incidents");
}

// --- Catalog with brand mapping ---
const products = [
  // Pawtrait Club
  { slug: "border-collie-watercolor-tee", brand: "pawtrait-club", name: "Camiseta Retrato Border Collie — Acuarela", priceCents: 2999, cogsCents: 1050 },
  { slug: "border-collie-line-art-hoodie", brand: "pawtrait-club", name: "Sudadera Border Collie — Line Art", priceCents: 4499, cogsCents: 1980 },
  { slug: "border-collie-royal-mug", brand: "pawtrait-club", name: "Taza Border Collie — Retrato Real", priceCents: 1699, cogsCents: 520 },
  { slug: "border-collie-pop-poster", brand: "pawtrait-club", name: "Póster Border Collie A3 — Pop Art", priceCents: 2299, cogsCents: 710 },
  { slug: "galgo-watercolor-tee", brand: "pawtrait-club", name: "Camiseta Galgo Español — Acuarela", priceCents: 2999, cogsCents: 1050 },
  { slug: "galgo-line-art-hoodie", brand: "pawtrait-club", name: "Sudadera Galgo — Line Art", priceCents: 4499, cogsCents: 1980 },
  { slug: "galgo-royal-mug", brand: "pawtrait-club", name: "Taza Galgo — Retrato Real", priceCents: 1699, cogsCents: 520 },
  { slug: "maltes-watercolor-tee", brand: "pawtrait-club", name: "Camiseta Bichón Maltés — Acuarela", priceCents: 2999, cogsCents: 1050 },
  { slug: "maltes-royal-mug", brand: "pawtrait-club", name: "Taza Maltés — Retrato Real", priceCents: 1699, cogsCents: 520 },
  { slug: "schnauzer-watercolor-tee", brand: "pawtrait-club", name: "Camiseta Schnauzer Mini — Acuarela", priceCents: 2999, cogsCents: 1050 },
  { slug: "schnauzer-line-art-hoodie", brand: "pawtrait-club", name: "Sudadera Schnauzer Mini — Line Art", priceCents: 4499, cogsCents: 1980 },
  // Café Solo
  { slug: "espresso-doppio-tee", brand: "cafe-solo", name: "Camiseta Espresso Doppio — 9 bar", priceCents: 2999, cogsCents: 1050 },
  { slug: "v60-snob-tee", brand: "cafe-solo", name: "Camiseta V60 Snob", priceCents: 2999, cogsCents: 1050 },
  { slug: "pour-over-hoodie", brand: "cafe-solo", name: "Sudadera Pour Over Ritual", priceCents: 4499, cogsCents: 1980 },
  { slug: "aeropress-master-mug", brand: "cafe-solo", name: "Taza AeroPress Master", priceCents: 1699, cogsCents: 520 },
  { slug: "espresso-curve-mug", brand: "cafe-solo", name: "Taza Espresso Extraction Curve", priceCents: 1699, cogsCents: 520 },
  { slug: "brewing-methods-poster", brand: "cafe-solo", name: "Póster Brewing Methods A3", priceCents: 2299, cogsCents: 710 },
];

const productsByBrand = products.reduce((m, p) => {
  (m[p.brand] = m[p.brand] || []).push(p);
  return m;
}, {});

// Different traffic mix per brand (simulates organic acquisition reality).
const BRAND_CHANNELS = {
  "pawtrait-club": [
    { name: "tiktok", w: 0.55, cvr: 0.020 },
    { name: "instagram", w: 0.22, cvr: 0.022 },
    { name: "etsy", w: 0.10, cvr: 0.045 },
    { name: "pinterest", w: 0.06, cvr: 0.012 },
    { name: "direct", w: 0.04, cvr: 0.035 },
    { name: "google", w: 0.03, cvr: 0.028 },
  ],
  "cafe-solo": [
    { name: "instagram", w: 0.45, cvr: 0.028 },
    { name: "youtube", w: 0.20, cvr: 0.038 },
    { name: "tiktok", w: 0.15, cvr: 0.016 },
    { name: "reddit", w: 0.10, cvr: 0.050 },
    { name: "direct", w: 0.06, cvr: 0.040 },
    { name: "google", w: 0.04, cvr: 0.032 },
  ],
};

const COUNTRIES = ["ES", "ES", "ES", "ES", "PT", "FR", "DE", "IT", "NL", "BE", "IE"];
const FIRST = ["María","Lucía","Carmen","Marta","Sofía","Laura","Alba","Andrea","Jorge","Pablo","David","Diego","Hugo","Ana","Sara","Paula","Carla"];
const LAST  = ["García","Rodríguez","Martínez","Fernández","López","Pérez","Sánchez","Gómez","Ruiz","Hernández","Jiménez","Díaz","Álvarez","Romero","Torres"];

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function weightedRand(arr) {
  const r = Math.random();
  let cum = 0;
  for (const x of arr) { cum += x.w; if (r <= cum) return x; }
  return arr[arr.length - 1];
}
function nanoid(n = 10) { return crypto.randomBytes(8).toString("base64url").slice(0, n); }
function isoDaysAgo(d, hourOffset = 0) {
  const dt = new Date();
  dt.setUTCDate(dt.getUTCDate() - d);
  dt.setUTCHours(8 + hourOffset, Math.floor(Math.random() * 60), Math.floor(Math.random() * 60), 0);
  return dt.toISOString().replace("T", " ").replace("Z", "");
}

const insertTraffic = db.prepare(
  `INSERT INTO traffic_events (session_id, brand_slug, path, referrer, source, user_agent, created_at) VALUES (?,?,?,?,?,?,?)`,
);
const insertFunnel = db.prepare(
  `INSERT INTO funnel_events (session_id, brand_slug, event, product_slug, value_cents, created_at) VALUES (?,?,?,?,?,?)`,
);
const insertOrder = db.prepare(
  `INSERT INTO orders (id, stripe_session_id, stripe_payment_id, brand_slug, customer_email, customer_name,
                       shipping_country, subtotal_cents, shipping_cents, tax_cents, stripe_fee_cents,
                       total_cents, currency, status, source, created_at, updated_at)
   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
);
const insertItem = db.prepare(
  `INSERT INTO order_items (order_id, product_slug, brand_slug, product_name, quantity, price_cents, cogs_cents)
   VALUES (?,?,?,?,?,?,?)`,
);
const insertIncident = db.prepare(
  `INSERT INTO incidents (order_id, type, severity, note, cost_cents, created_at)
   VALUES (?,?,?,?,?,?)`,
);

// Brand-specific path templates so traffic looks realistic.
function randomBrandPath(brand) {
  const p = rand(productsByBrand[brand]);
  return Math.random() < 0.4 ? `/b/${brand}` : `/b/${brand}/shop/${p.slug}`;
}

const tx = db.transaction(() => {
  let totalOrders = 0, totalSessions = 0, totalRevenue = 0;

  for (const brand of Object.keys(productsByBrand)) {
    const channels = BRAND_CHANNELS[brand];
    // Café Solo gets less traffic than Pawtrait (newer brand) — realistic ramp.
    const trafficMult = brand === "pawtrait-club" ? 1 : 0.55;

    for (let d = 13; d >= 0; d--) {
      const daySessions = Math.floor((30 + d * 6 + Math.random() * 50) * trafficMult);
      totalSessions += daySessions;

      for (let i = 0; i < daySessions; i++) {
        const c = weightedRand(channels);
        const sid = nanoid(12);
        const refer = c.name === "tiktok" ? "https://tiktok.com/" :
                      c.name === "instagram" ? "https://instagram.com/" :
                      c.name === "etsy" ? "https://etsy.com/" :
                      c.name === "pinterest" ? "https://pinterest.com/" :
                      c.name === "youtube" ? "https://youtube.com/" :
                      c.name === "reddit" ? "https://reddit.com/" :
                      c.name === "google" ? "https://google.com/" : null;

        insertTraffic.run(sid, brand, `/b/${brand}`, refer, c.name, "Mozilla/5.0 Demo", isoDaysAgo(d));

        if (Math.random() < 0.6) {
          const p = rand(productsByBrand[brand]);
          insertTraffic.run(sid, brand, `/b/${brand}/shop/${p.slug}`, refer, c.name, "Mozilla/5.0 Demo", isoDaysAgo(d, 1));
          insertFunnel.run(sid, brand, "view_product", p.slug, p.priceCents, isoDaysAgo(d, 1));
        }
        if (Math.random() < 0.12) insertFunnel.run(sid, brand, "add_to_cart", null, null, isoDaysAgo(d, 2));
        if (Math.random() < 0.08) insertFunnel.run(sid, brand, "begin_checkout", null, null, isoDaysAgo(d, 2));

        if (Math.random() < c.cvr) {
          const orderId = `ord_${nanoid(10)}`;
          const itemCount = Math.random() < 0.7 ? 1 : Math.random() < 0.85 ? 2 : 3;
          const items = Array.from({ length: itemCount }, () => ({ ...rand(productsByBrand[brand]), quantity: 1 }));
          const subtotal = items.reduce((s, it) => s + it.priceCents, 0);
          const shipping = 495;
          const total = subtotal + shipping;
          const fee = Math.round(total * 0.014) + 25;
          const country = rand(COUNTRIES);
          const name = `${rand(FIRST)} ${rand(LAST)}`;
          const email = `${name.toLowerCase().replace(/\s|á|é|í|ó|ú/g, m => ({"á":"a","é":"e","í":"i","ó":"o","ú":"u"}[m] || ""))}@demo.example`;
          const status = d > 1 ? (Math.random() < 0.85 ? "fulfilled" : "paid") : "paid";
          const created = isoDaysAgo(d, 3);

          insertOrder.run(orderId, `cs_demo_${nanoid(12)}`, `pi_demo_${nanoid(12)}`, brand, email, name,
            country, subtotal, shipping, 0, fee, total, "EUR", status, c.name, created, created);
          for (const it of items) {
            insertItem.run(orderId, it.slug, brand, it.name, it.quantity, it.priceCents, it.cogsCents);
          }
          insertFunnel.run(sid, brand, "paid", null, total, created);
          totalOrders++;
          totalRevenue += total;

          if (Math.random() < 0.03) {
            insertIncident.run(orderId, "refund", "low",
              "Cliente cambió de talla, reembolso parcial.",
              Math.round(total * 0.4), created);
          }
        }
      }
    }
  }

  console.log(`[demo] inserted: ${totalOrders} orders / ${totalSessions} sessions / €${(totalRevenue/100).toFixed(2)} revenue across ${Object.keys(productsByBrand).length} brands (14d)`);
});

tx();
console.log("[demo] done. Visit http://localhost:3000/admin (password: see .env.local).");
