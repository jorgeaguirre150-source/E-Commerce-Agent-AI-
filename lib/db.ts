/**
 * SQLite data layer (better-sqlite3).
 *
 * - Local dev: a file under ./data/pawtrait.db (gitignored).
 * - Serverless (Vercel, AWS Lambda): in-memory SQLite to keep the storefront
 *   working. Persistent production data requires Turso — see README.
 *
 * Tables:
 *   products          — mirror of the static catalog (seeded on boot)
 *   orders            — one row per Stripe checkout that succeeded
 *   order_items       — one row per SKU in each order
 *   traffic_events    — every pageview / interesting click (funnel input)
 *   funnel_events     — semantic events (view_product, add_to_cart, paid…)
 *   incidents         — refunds, supplier issues, manual flags
 *   meta              — schema version + misc kv state
 */

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { products, seedVersion } from "./products";

let db: Database.Database | null = null;

function dbFile(): string {
  const raw = process.env.DATABASE_FILE ?? "./data/pawtrait.db";
  return path.isAbsolute(raw) ? raw : path.join(process.cwd(), raw);
}

function isServerless(): boolean {
  return process.env.VERCEL === "1" || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
}

export function getDb(): Database.Database {
  if (db) return db;

  if (isServerless()) {
    db = new Database(":memory:");
    db.pragma("foreign_keys = ON");
  } else {
    const file = dbFile();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    db = new Database(file);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
  }

  migrate(db);
  seed(db);
  return db;
}

function columnExists(d: Database.Database, table: string, col: string): boolean {
  const rows = d.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return rows.some((r) => r.name === col);
}

function migrate(d: Database.Database): void {
  d.exec(`
    CREATE TABLE IF NOT EXISTS products (
      slug         TEXT PRIMARY KEY,
      name         TEXT NOT NULL,
      brand_slug   TEXT NOT NULL DEFAULT 'pawtrait-club',
      niche_slug   TEXT NOT NULL,
      niche_name   TEXT NOT NULL,
      type         TEXT NOT NULL,
      description  TEXT NOT NULL,
      price_cents  INTEGER NOT NULL,
      cogs_cents   INTEGER NOT NULL,
      image_url    TEXT NOT NULL,
      active       INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id                  TEXT PRIMARY KEY,
      stripe_session_id   TEXT UNIQUE,
      stripe_payment_id   TEXT,
      brand_slug          TEXT NOT NULL DEFAULT 'pawtrait-club',
      customer_email      TEXT,
      customer_name       TEXT,
      shipping_country    TEXT,
      subtotal_cents      INTEGER NOT NULL,
      shipping_cents      INTEGER NOT NULL DEFAULT 0,
      tax_cents           INTEGER NOT NULL DEFAULT 0,
      stripe_fee_cents    INTEGER NOT NULL DEFAULT 0,
      total_cents         INTEGER NOT NULL,
      currency            TEXT NOT NULL DEFAULT 'EUR',
      status              TEXT NOT NULL DEFAULT 'pending',
      source              TEXT,
      created_at          TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id     TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_slug TEXT NOT NULL,
      brand_slug   TEXT NOT NULL DEFAULT 'pawtrait-club',
      product_name TEXT NOT NULL,
      quantity     INTEGER NOT NULL,
      price_cents  INTEGER NOT NULL,
      cogs_cents   INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS traffic_events (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id   TEXT NOT NULL,
      brand_slug   TEXT,
      path         TEXT NOT NULL,
      referrer     TEXT,
      source       TEXT,
      user_agent   TEXT,
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS funnel_events (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id   TEXT NOT NULL,
      brand_slug   TEXT,
      event        TEXT NOT NULL,
      product_slug TEXT,
      value_cents  INTEGER,
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id   TEXT REFERENCES orders(id),
      type       TEXT NOT NULL,
      severity   TEXT NOT NULL,
      note       TEXT NOT NULL,
      cost_cents INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS meta (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_created     ON orders(created_at);
    CREATE INDEX IF NOT EXISTS idx_orders_status      ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_brand       ON orders(brand_slug);
    CREATE INDEX IF NOT EXISTS idx_traffic_session    ON traffic_events(session_id);
    CREATE INDEX IF NOT EXISTS idx_traffic_brand      ON traffic_events(brand_slug);
    CREATE INDEX IF NOT EXISTS idx_funnel_event       ON funnel_events(event, created_at);
  `);

  // Online migration: add brand_slug to existing tables (data created before v2).
  const tables: Array<{ name: string; defaultBrand: string | null }> = [
    { name: "products", defaultBrand: "pawtrait-club" },
    { name: "orders", defaultBrand: "pawtrait-club" },
    { name: "order_items", defaultBrand: "pawtrait-club" },
    { name: "traffic_events", defaultBrand: null },
    { name: "funnel_events", defaultBrand: null },
  ];
  for (const t of tables) {
    if (!columnExists(d, t.name, "brand_slug")) {
      const defaultClause = t.defaultBrand
        ? `NOT NULL DEFAULT '${t.defaultBrand}'`
        : "";
      d.exec(`ALTER TABLE ${t.name} ADD COLUMN brand_slug TEXT ${defaultClause}`);
    }
  }
  // niche_slug / niche_name on products (also new in v2).
  if (!columnExists(d, "products", "niche_slug")) {
    d.exec(`ALTER TABLE products ADD COLUMN niche_slug TEXT NOT NULL DEFAULT ''`);
  }
  if (!columnExists(d, "products", "niche_name")) {
    d.exec(`ALTER TABLE products ADD COLUMN niche_name TEXT NOT NULL DEFAULT ''`);
  }
}

function seed(d: Database.Database): void {
  const current = d.prepare("SELECT value FROM meta WHERE key = 'seed_version'").get() as
    | { value: string }
    | undefined;

  if (current && Number(current.value) === seedVersion) return;

  const insert = d.prepare(`
    INSERT INTO products (slug, name, brand_slug, niche_slug, niche_name, type, description, price_cents, cogs_cents, image_url, active)
    VALUES (@slug, @name, @brandSlug, @nicheSlug, @nicheName, @type, @description, @priceCents, @cogsCents, @imageUrl, @active)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      brand_slug = excluded.brand_slug,
      niche_slug = excluded.niche_slug,
      niche_name = excluded.niche_name,
      type = excluded.type,
      description = excluded.description,
      price_cents = excluded.price_cents,
      cogs_cents = excluded.cogs_cents,
      image_url = excluded.image_url,
      active = excluded.active
  `);

  const tx = d.transaction(() => {
    for (const p of products) {
      insert.run({
        slug: p.slug,
        name: p.name,
        brandSlug: p.brandSlug,
        nicheSlug: p.nicheSlug,
        nicheName: p.nicheName,
        type: p.type,
        description: p.description,
        priceCents: p.priceCents,
        cogsCents: p.cogsCents,
        imageUrl: p.imageUrl,
        active: p.active ? 1 : 0,
      });
    }
    d.prepare("INSERT OR REPLACE INTO meta(key, value) VALUES ('seed_version', ?)").run(
      String(seedVersion),
    );
  });
  tx();
}

// ------------------------------------------------------------------
// Queries
// ------------------------------------------------------------------

export interface OrderRow {
  id: string;
  stripe_session_id: string | null;
  brand_slug: string;
  customer_email: string | null;
  customer_name: string | null;
  subtotal_cents: number;
  total_cents: number;
  stripe_fee_cents: number;
  status: string;
  source: string | null;
  created_at: string;
}

export interface KPISnapshot {
  revenue_today_cents: number;
  revenue_mtd_cents: number;
  revenue_all_cents: number;
  orders_today: number;
  orders_mtd: number;
  orders_all: number;
  aov_cents: number;
  gross_margin_cents: number;
  gross_margin_pct: number;
  pending_orders: number;
  fulfilled_orders: number;
  open_incidents: number;
  hidden_costs_cents: number;
  sessions_today: number;
  cvr_today_pct: number;
}

export function getKpis(brandSlug?: string): KPISnapshot {
  const d = getDb();
  const brandFilter = brandSlug ? "AND brand_slug = ?" : "";
  const brandArgs = brandSlug ? [brandSlug] : [];

  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const sumPaidSince = (since: string): { revenue: number; orders: number } => {
    return d
      .prepare(
        `SELECT COALESCE(SUM(total_cents),0) AS revenue, COUNT(*) AS orders
         FROM orders WHERE status IN ('paid','fulfilled') AND created_at >= ? ${brandFilter}`,
      )
      .get(since, ...brandArgs) as { revenue: number; orders: number };
  };

  const today = sumPaidSince(todayStart.toISOString());
  const mtd = sumPaidSince(monthStart.toISOString());
  const all = d
    .prepare(
      `SELECT COALESCE(SUM(total_cents),0) AS revenue, COUNT(*) AS orders
       FROM orders WHERE status IN ('paid','fulfilled') ${brandFilter}`,
    )
    .get(...brandArgs) as { revenue: number; orders: number };

  const margin = d
    .prepare(
      `SELECT COALESCE(SUM((oi.price_cents - oi.cogs_cents) * oi.quantity),0) AS margin_cents,
              COALESCE(SUM(oi.price_cents * oi.quantity),0) AS gross_cents
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status IN ('paid','fulfilled') ${brandSlug ? "AND o.brand_slug = ?" : ""}`,
    )
    .get(...brandArgs) as { margin_cents: number; gross_cents: number };

  const status = d
    .prepare(
      `SELECT
         SUM(CASE WHEN status = 'pending'   THEN 1 ELSE 0 END) AS pending,
         SUM(CASE WHEN status = 'fulfilled' THEN 1 ELSE 0 END) AS fulfilled
       FROM orders WHERE 1=1 ${brandFilter}`,
    )
    .get(...brandArgs) as { pending: number | null; fulfilled: number | null };

  const incidents = d
    .prepare(
      `SELECT COUNT(*) AS open_count, COALESCE(SUM(cost_cents),0) AS hidden
       FROM incidents`,
    )
    .get() as { open_count: number; hidden: number };

  const trafficBrand = brandSlug ? "AND brand_slug = ?" : "";
  const sessionsToday = d
    .prepare(
      `SELECT COUNT(DISTINCT session_id) AS s
       FROM traffic_events
       WHERE created_at >= ? ${trafficBrand}`,
    )
    .get(todayStart.toISOString(), ...brandArgs) as { s: number };

  const aovCents = all.orders > 0 ? Math.round(all.revenue / all.orders) : 0;
  const cvrTodayPct =
    sessionsToday.s > 0 ? +((today.orders / sessionsToday.s) * 100).toFixed(2) : 0;
  const grossPct =
    margin.gross_cents > 0
      ? +((margin.margin_cents / margin.gross_cents) * 100).toFixed(1)
      : 0;

  return {
    revenue_today_cents: today.revenue,
    revenue_mtd_cents: mtd.revenue,
    revenue_all_cents: all.revenue,
    orders_today: today.orders,
    orders_mtd: mtd.orders,
    orders_all: all.orders,
    aov_cents: aovCents,
    gross_margin_cents: margin.margin_cents,
    gross_margin_pct: grossPct,
    pending_orders: status.pending ?? 0,
    fulfilled_orders: status.fulfilled ?? 0,
    open_incidents: incidents.open_count,
    hidden_costs_cents: incidents.hidden,
    sessions_today: sessionsToday.s,
    cvr_today_pct: cvrTodayPct,
  };
}

export function listOrders(limit = 50, brandSlug?: string): OrderRow[] {
  const filter = brandSlug ? "WHERE brand_slug = ?" : "";
  const args: (string | number)[] = brandSlug ? [brandSlug, limit] : [limit];
  return getDb()
    .prepare(
      `SELECT id, stripe_session_id, brand_slug, customer_email, customer_name,
              subtotal_cents, total_cents, stripe_fee_cents, status, source, created_at
       FROM orders ${filter} ORDER BY created_at DESC LIMIT ?`,
    )
    .all(...args) as OrderRow[];
}

export interface RevenuePoint {
  day: string;
  revenue_cents: number;
  orders: number;
}

export function revenueLastNDays(n = 14, brandSlug?: string): RevenuePoint[] {
  const filter = brandSlug ? "AND orders.brand_slug = ?" : "";
  const args: (string | number)[] = brandSlug ? [n - 1, brandSlug] : [n - 1];
  return getDb()
    .prepare(
      `WITH RECURSIVE days(day) AS (
         SELECT date('now', '-' || ? || ' days')
         UNION ALL
         SELECT date(day, '+1 day') FROM days WHERE day < date('now')
       )
       SELECT
         days.day AS day,
         COALESCE(SUM(orders.total_cents),0) AS revenue_cents,
         COUNT(orders.id) AS orders
       FROM days
       LEFT JOIN orders
         ON date(orders.created_at) = days.day
         AND orders.status IN ('paid','fulfilled')
         ${filter}
       GROUP BY days.day
       ORDER BY days.day ASC`,
    )
    .all(...args) as RevenuePoint[];
}

export interface TrafficSourceRow {
  source: string;
  sessions: number;
  orders: number;
  revenue_cents: number;
}

export function trafficSourcesLast30d(brandSlug?: string): TrafficSourceRow[] {
  const tFilter = brandSlug ? "AND brand_slug = ?" : "";
  const oFilter = brandSlug ? "AND brand_slug = ?" : "";
  const tArgs: string[] = brandSlug ? [brandSlug] : [];
  const oArgs: string[] = brandSlug ? [brandSlug] : [];
  return getDb()
    .prepare(
      `WITH t AS (
         SELECT COALESCE(source,'direct') AS source,
                COUNT(DISTINCT session_id) AS sessions
         FROM traffic_events
         WHERE created_at >= datetime('now','-30 days') ${tFilter}
         GROUP BY COALESCE(source,'direct')
       ),
       o AS (
         SELECT COALESCE(source,'direct') AS source,
                COUNT(*) AS orders,
                COALESCE(SUM(total_cents),0) AS revenue_cents
         FROM orders
         WHERE status IN ('paid','fulfilled')
           AND date(created_at) >= date('now','-30 days') ${oFilter}
         GROUP BY COALESCE(source,'direct')
       )
       SELECT t.source, t.sessions,
              COALESCE(o.orders,0) AS orders,
              COALESCE(o.revenue_cents,0) AS revenue_cents
       FROM t LEFT JOIN o ON o.source = t.source
       ORDER BY t.sessions DESC`,
    )
    .all(...tArgs, ...oArgs) as TrafficSourceRow[];
}

/**
 * Aggregate revenue / orders / sessions per brand — used by the umbrella
 * dashboard to compare brand performance side by side.
 */
export interface BrandSummary {
  brand_slug: string;
  orders: number;
  revenue_cents: number;
  sessions_30d: number;
}

export function brandSummaries(): BrandSummary[] {
  return getDb()
    .prepare(
      `WITH o AS (
         SELECT brand_slug, COUNT(*) AS orders, COALESCE(SUM(total_cents),0) AS revenue_cents
         FROM orders WHERE status IN ('paid','fulfilled')
         GROUP BY brand_slug
       ),
       s AS (
         SELECT brand_slug, COUNT(DISTINCT session_id) AS sessions_30d
         FROM traffic_events
         WHERE created_at >= datetime('now','-30 days') AND brand_slug IS NOT NULL
         GROUP BY brand_slug
       ),
       all_brands AS (
         SELECT brand_slug FROM o
         UNION
         SELECT brand_slug FROM s
       )
       SELECT all_brands.brand_slug AS brand_slug,
              COALESCE(o.orders,0) AS orders,
              COALESCE(o.revenue_cents,0) AS revenue_cents,
              COALESCE(s.sessions_30d,0) AS sessions_30d
       FROM all_brands
       LEFT JOIN o ON o.brand_slug = all_brands.brand_slug
       LEFT JOIN s ON s.brand_slug = all_brands.brand_slug
       ORDER BY revenue_cents DESC`,
    )
    .all() as BrandSummary[];
}

// ------------------------------------------------------------------
// Mutations
// ------------------------------------------------------------------

export function insertOrder(input: {
  id: string;
  stripeSessionId: string;
  stripePaymentId?: string | null;
  brandSlug: string;
  email?: string | null;
  name?: string | null;
  country?: string | null;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  stripeFeeCents: number;
  totalCents: number;
  currency: string;
  source?: string | null;
  items: Array<{
    productSlug: string;
    brandSlug: string;
    productName: string;
    quantity: number;
    priceCents: number;
    cogsCents: number;
  }>;
}): void {
  const d = getDb();
  const tx = d.transaction(() => {
    d.prepare(
      `INSERT INTO orders (
         id, stripe_session_id, stripe_payment_id, brand_slug, customer_email, customer_name,
         shipping_country, subtotal_cents, shipping_cents, tax_cents, stripe_fee_cents,
         total_cents, currency, status, source
       ) VALUES (
         @id, @stripeSessionId, @stripePaymentId, @brandSlug, @email, @name,
         @country, @subtotalCents, @shippingCents, @taxCents, @stripeFeeCents,
         @totalCents, @currency, 'paid', @source
       )
       ON CONFLICT(stripe_session_id) DO UPDATE SET
         status = 'paid',
         updated_at = datetime('now')`,
    ).run({
      id: input.id,
      stripeSessionId: input.stripeSessionId,
      stripePaymentId: input.stripePaymentId ?? null,
      brandSlug: input.brandSlug,
      email: input.email ?? null,
      name: input.name ?? null,
      country: input.country ?? null,
      subtotalCents: input.subtotalCents,
      shippingCents: input.shippingCents,
      taxCents: input.taxCents,
      stripeFeeCents: input.stripeFeeCents,
      totalCents: input.totalCents,
      currency: input.currency,
      source: input.source ?? null,
    });

    const itemStmt = d.prepare(
      `INSERT INTO order_items (order_id, product_slug, brand_slug, product_name, quantity, price_cents, cogs_cents)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const it of input.items) {
      itemStmt.run(
        input.id,
        it.productSlug,
        it.brandSlug,
        it.productName,
        it.quantity,
        it.priceCents,
        it.cogsCents,
      );
    }
  });
  tx();
}

export function recordTraffic(input: {
  sessionId: string;
  brandSlug?: string | null;
  path: string;
  referrer?: string | null;
  source?: string | null;
  userAgent?: string | null;
}): void {
  getDb()
    .prepare(
      `INSERT INTO traffic_events (session_id, brand_slug, path, referrer, source, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.sessionId,
      input.brandSlug ?? null,
      input.path,
      input.referrer ?? null,
      input.source ?? null,
      input.userAgent ?? null,
    );
}

export function recordFunnel(input: {
  sessionId: string;
  brandSlug?: string | null;
  event: string;
  productSlug?: string | null;
  valueCents?: number | null;
}): void {
  getDb()
    .prepare(
      `INSERT INTO funnel_events (session_id, brand_slug, event, product_slug, value_cents)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(
      input.sessionId,
      input.brandSlug ?? null,
      input.event,
      input.productSlug ?? null,
      input.valueCents ?? null,
    );
}
