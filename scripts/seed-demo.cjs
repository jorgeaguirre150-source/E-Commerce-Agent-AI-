/* eslint-disable */
/**
 * DEMO DATA SEEDER — local development only.
 *
 *   node scripts/seed-demo.cjs            # add demo data
 *   node scripts/seed-demo.cjs --reset    # wipe orders/traffic/funnel/incidents first
 *
 * Generates plausible orders, traffic, funnel events distributed over the
 * last 14 days so the /admin dashboard looks like a real shop in action.
 * Safe to run multiple times (it ALWAYS inserts new rows — use --reset to clean).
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

// --- Schema (mirrors lib/db.ts so this script is standalone) ---
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    slug TEXT PRIMARY KEY, name TEXT NOT NULL, breed TEXT NOT NULL, breed_slug TEXT NOT NULL,
    type TEXT NOT NULL, description TEXT NOT NULL, price_cents INTEGER NOT NULL,
    cogs_cents INTEGER NOT NULL, image_url TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, stripe_session_id TEXT UNIQUE, stripe_payment_id TEXT,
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
    product_slug TEXT NOT NULL, product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL, price_cents INTEGER NOT NULL, cogs_cents INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS traffic_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT NOT NULL, path TEXT NOT NULL,
    referrer TEXT, source TEXT, user_agent TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS funnel_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT NOT NULL, event TEXT NOT NULL,
    product_slug TEXT, value_cents INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT REFERENCES orders(id),
    type TEXT NOT NULL, severity TEXT NOT NULL, note TEXT NOT NULL,
    cost_cents INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);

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

// --- Catalog (need products for FK + COGS) ---
const products = [
  { slug: "border-collie-watercolor-tee", name: "Camiseta Retrato Border Collie — Acuarela", priceCents: 2999, cogsCents: 1050 },
  { slug: "border-collie-line-art-hoodie", name: "Sudadera Border Collie — Line Art", priceCents: 4499, cogsCents: 1980 },
  { slug: "border-collie-royal-mug", name: "Taza Border Collie — Retrato Real", priceCents: 1699, cogsCents: 520 },
  { slug: "border-collie-pop-poster", name: "Póster Border Collie A3 — Pop Art", priceCents: 2299, cogsCents: 710 },
  { slug: "galgo-watercolor-tee", name: "Camiseta Galgo Español — Acuarela", priceCents: 2999, cogsCents: 1050 },
  { slug: "galgo-line-art-hoodie", name: "Sudadera Galgo — Line Art", priceCents: 4499, cogsCents: 1980 },
  { slug: "galgo-royal-mug", name: "Taza Galgo — Retrato Real", priceCents: 1699, cogsCents: 520 },
  { slug: "galgo-pop-poster", name: "Póster Galgo A3 — Pop Art", priceCents: 2299, cogsCents: 710 },
  { slug: "maltes-watercolor-tee", name: "Camiseta Bichón Maltés — Acuarela", priceCents: 2999, cogsCents: 1050 },
  { slug: "maltes-royal-mug", name: "Taza Maltés — Retrato Real", priceCents: 1699, cogsCents: 520 },
  { slug: "schnauzer-watercolor-tee", name: "Camiseta Schnauzer Mini — Acuarela", priceCents: 2999, cogsCents: 1050 },
  { slug: "schnauzer-line-art-hoodie", name: "Sudadera Schnauzer Mini — Line Art", priceCents: 4499, cogsCents: 1980 },
];

const SOURCES = [
  { name: "tiktok",    sessionWeight: 0.50, conversionRate: 0.018 },
  { name: "instagram", sessionWeight: 0.22, conversionRate: 0.022 },
  { name: "etsy",      sessionWeight: 0.10, conversionRate: 0.045 },
  { name: "pinterest", sessionWeight: 0.08, conversionRate: 0.012 },
  { name: "direct",    sessionWeight: 0.06, conversionRate: 0.035 },
  { name: "google",    sessionWeight: 0.04, conversionRate: 0.028 },
];

const COUNTRIES = ["ES", "ES", "ES", "ES", "PT", "FR", "DE", "IT", "NL", "BE", "IE"];
const FIRST = ["María","Lucía","Carmen","Marta","Sofía","Laura","Alba","Andrea","Jorge","Pablo","David","Diego","Hugo","Ana","Sara","Paula","Carla"];
const LAST  = ["García","Rodríguez","Martínez","Fernández","López","Pérez","Sánchez","Gómez","Ruiz","Hernández","Jiménez","Díaz","Álvarez","Romero","Torres"];

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function weightedRand(sources) {
  const r = Math.random();
  let cum = 0;
  for (const s of sources) { cum += s.sessionWeight; if (r <= cum) return s; }
  return sources[sources.length - 1];
}
function nanoid(n = 10) { return crypto.randomBytes(8).toString("base64url").slice(0, n); }
function isoDaysAgo(d, hourOffset = 0) {
  const dt = new Date();
  dt.setUTCDate(dt.getUTCDate() - d);
  dt.setUTCHours(8 + hourOffset, Math.floor(Math.random() * 60), Math.floor(Math.random() * 60), 0);
  return dt.toISOString().replace("T", " ").replace("Z", "");
}

// --- Generate 14 days of traffic ---
const insertTraffic = db.prepare(
  `INSERT INTO traffic_events (session_id, path, referrer, source, user_agent, created_at) VALUES (?,?,?,?,?,?)`,
);
const insertFunnel = db.prepare(
  `INSERT INTO funnel_events (session_id, event, product_slug, value_cents, created_at) VALUES (?,?,?,?,?)`,
);
const insertOrder = db.prepare(
  `INSERT INTO orders (id, stripe_session_id, stripe_payment_id, customer_email, customer_name,
                       shipping_country, subtotal_cents, shipping_cents, tax_cents, stripe_fee_cents,
                       total_cents, currency, status, source, created_at, updated_at)
   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
);
const insertItem = db.prepare(
  `INSERT INTO order_items (order_id, product_slug, product_name, quantity, price_cents, cogs_cents)
   VALUES (?,?,?,?,?,?)`,
);
const insertIncident = db.prepare(
  `INSERT INTO incidents (order_id, type, severity, note, cost_cents, created_at)
   VALUES (?,?,?,?,?,?)`,
);

const tx = db.transaction(() => {
  let totalOrders = 0;
  let totalSessions = 0;
  let totalRevenueCents = 0;

  for (let d = 13; d >= 0; d--) {
    // Daily traffic that grows over time (curve simulates organic growth ramp).
    const daySessions = Math.floor(40 + d * 8 + Math.random() * 60);
    totalSessions += daySessions;

    for (let i = 0; i < daySessions; i++) {
      const src = weightedRand(SOURCES);
      const sid = nanoid(12);
      const refer = src.name === "tiktok" ? "https://tiktok.com/" :
                    src.name === "instagram" ? "https://instagram.com/" :
                    src.name === "etsy" ? "https://etsy.com/" :
                    src.name === "pinterest" ? "https://pinterest.com/" :
                    src.name === "google" ? "https://google.com/" : null;

      insertTraffic.run(sid, "/", refer, src.name, "Mozilla/5.0 Demo", isoDaysAgo(d));
      // 60% also viewed a product
      if (Math.random() < 0.6) {
        const p = rand(products);
        insertTraffic.run(sid, `/shop/${p.slug}`, refer, src.name, "Mozilla/5.0 Demo", isoDaysAgo(d, 1));
        insertFunnel.run(sid, "view_product", p.slug, p.priceCents, isoDaysAgo(d, 1));
      }
      // 12% added to cart, 8% reached checkout
      if (Math.random() < 0.12) insertFunnel.run(sid, "add_to_cart", null, null, isoDaysAgo(d, 2));
      if (Math.random() < 0.08) insertFunnel.run(sid, "begin_checkout", null, null, isoDaysAgo(d, 2));

      // Conversion → order
      if (Math.random() < src.conversionRate) {
        const orderId = `ord_${nanoid(10)}`;
        // 1-3 items per order
        const itemCount = Math.random() < 0.7 ? 1 : Math.random() < 0.85 ? 2 : 3;
        const items = Array.from({ length: itemCount }, () => ({ ...rand(products), quantity: 1 }));
        const subtotal = items.reduce((s, it) => s + it.priceCents, 0);
        const shipping = 495;
        const total = subtotal + shipping;
        const fee = Math.round(total * 0.014) + 25;
        const country = rand(COUNTRIES);
        const name = `${rand(FIRST)} ${rand(LAST)}`;
        const email = `${name.toLowerCase().replace(/\s|á|é|í|ó|ú/g, m => ({"á":"a","é":"e","í":"i","ó":"o","ú":"u"}[m] || ""))}@demo.example`;
        const status = d > 1 ? (Math.random() < 0.85 ? "fulfilled" : "paid") : "paid";
        const created = isoDaysAgo(d, 3);

        insertOrder.run(orderId, `cs_demo_${nanoid(12)}`, `pi_demo_${nanoid(12)}`, email, name,
          country, subtotal, shipping, 0, fee, total, "EUR", status, src.name, created, created);
        for (const it of items) {
          insertItem.run(orderId, it.slug, it.name, it.quantity, it.priceCents, it.cogsCents);
        }
        insertFunnel.run(sid, "paid", null, total, created);
        totalOrders++;
        totalRevenueCents += total;

        // Tiny chance of a refund incident
        if (Math.random() < 0.03) {
          insertIncident.run(orderId, "refund", "low",
            "Cliente cambió de talla, reembolso parcial.",
            Math.round(total * 0.4), created);
        }
      }
    }
  }

  console.log(`[demo] inserted: ${totalOrders} orders / ${totalSessions} sessions / €${(totalRevenueCents/100).toFixed(2)} revenue (14d)`);
});

tx();
console.log("[demo] done. Visit http://localhost:3000/admin (password: see .env.local).");
