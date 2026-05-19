# Pawtrait Club

E-commerce de Print on Demand para dueños de razas concretas (Border Collie, Galgo Español, Bichón Maltés, Schnauzer Mini). Camisetas, sudaderas, tazas y pósters con arte exclusivo, producidos bajo demanda en Europa.

Stack: **Next.js 16 (App Router) · React 19 · TypeScript · TailwindCSS 4 · Stripe Checkout · better-sqlite3 · Zustand**.

Sin coste fijo en Fase 1 — Stripe y Printful cobran solo cuando hay venta; el hosting cabe en el free tier de Vercel/Cloudflare; la base de datos es un fichero SQLite local que migra a Turso/Postgres para producción multi-instancia.

---

## Estructura

```
app/
  page.tsx                  Landing
  shop/page.tsx             Catálogo (filtros por raza/tipo)
  shop/[slug]/page.tsx      Ficha producto
  checkout/success|cancel   Tras Stripe Checkout
  admin/                    Command Center (KPIs, pedidos) — gated
  api/
    track                   Pageviews + funnel events
    checkout                Crea Stripe Checkout Session
    webhooks/stripe         Webhook receiver (orders, refunds)
    kpis | orders           JSON para el dashboard
    admin/login | logout    Cookie de sesión admin
components/                 Header, Footer, ProductCard, Cart, admin/*
lib/
  db.ts                     SQLite schema + queries + seed
  products.ts               Catálogo seed (12+ SKUs)
  stripe.ts                 Cliente Stripe servidor
  auth.ts                   Cookie HMAC admin
  utils.ts
store/cart.ts               Zustand cart persistido en localStorage
proxy.ts                    Sesión visitor (pwt_sid) + x-pathname (Next 16 reemplaza middleware.ts)
```

---

## Setup local (5 minutos)

### 1. Variables de entorno

```bash
cp .env.example .env.local
```

Edita `.env.local` y rellena al menos:

| Variable | Cómo conseguirla |
|---|---|
| `ADMIN_PASSWORD` | Inventa una. Será tu password para `/admin/login`. |
| `STRIPE_SECRET_KEY` | https://dashboard.stripe.com/test/apikeys → "Secret key". |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Mismo sitio → "Publishable key". |
| `STRIPE_WEBHOOK_SECRET` | Se completa en el paso 3. |

### 2. Arrancar

```bash
npm run dev
```

Visita:
- `http://localhost:3000` — tienda
- `http://localhost:3000/admin/login` — login admin
- `http://localhost:3000/admin` — dashboard

El fichero SQLite se crea automáticamente en `./data/pawtrait.db` la primera vez que se hace un query.

### 3. Webhook Stripe en local (para que las ventas test se graben en la BBDD)

Instala el [Stripe CLI](https://stripe.com/docs/stripe-cli) y en otra terminal:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

El CLI imprime un `whsec_...`. Pégalo en `.env.local` como `STRIPE_WEBHOOK_SECRET` y reinicia `npm run dev`.

### 4. Hacer una compra de prueba

1. Añade cualquier producto al carrito.
2. Pulsa **Ir a pagar**.
3. En la pantalla Stripe usa la tarjeta de prueba `4242 4242 4242 4242`, fecha cualquiera futura, CVC cualquiera.
4. Vuelve a `/admin` — el pedido aparece, el KPI de ingresos sube, el gráfico se actualiza.

---

## Tracking — qué guarda y dónde

| Tabla | Qué entra |
|---|---|
| `traffic_events` | Cada pageview con `pwt_sid`, path, referrer, source (utm_source/ref/referrer host). |
| `funnel_events` | `view_product`, `add_to_cart`, `begin_checkout`, `paid`. |
| `orders` | Una fila por `checkout.session.completed`. Incluye coste Stripe estimado. |
| `order_items` | Una fila por SKU del pedido, con `price_cents` y `cogs_cents` para el margen real. |
| `incidents` | Reservado para refunds, fallos de proveedor, contracargos. |

El dashboard `/admin` calcula KPIs vivos: ingresos (hoy/MTD/totales), AOV, margen bruto, CVR, sesiones, pedidos pendientes/fulfilled, costes ocultos, fuentes de tráfico (30d), gráfico 14d.

---

## Deploy producción (Vercel free tier)

```bash
npm i -g vercel
vercel
```

Cuando termine:

1. **Variables de entorno en Vercel** — copia las mismas de `.env.local` excepto `DATABASE_FILE`.
2. **Migra la BBDD a Turso** (el filesystem de Vercel es read-only). 30 segundos:
   ```bash
   npm i -g @libsql/cli
   turso db create pawtrait
   turso db tokens create pawtrait
   ```
   Reemplaza `import Database from "better-sqlite3"` en `lib/db.ts` por `@libsql/client` y exporta `DATABASE_URL` + `DATABASE_AUTH_TOKEN` en Vercel. (Quedará pendiente como tarea de migración.)
3. **Webhook Stripe en producción**:
   - https://dashboard.stripe.com/webhooks → "Add endpoint"
   - URL: `https://<tu-dominio>/api/webhooks/stripe`
   - Eventos: `checkout.session.completed`, `charge.refunded`
   - Copia el `whsec_...` al env var `STRIPE_WEBHOOK_SECRET` en Vercel.
4. **Cambia las claves Stripe a live** (`sk_live_...`, `pk_live_...`) cuando estés listo para cobrar de verdad.

---

## Integración Printful (fulfillment automático)

El stub queda preparado en env (`PRINTFUL_API_KEY`, `PRINTFUL_STORE_ID`). Para activar fulfillment automático:

1. Da de alta cuenta en https://www.printful.com → conecta una tienda "Manual order/API".
2. Crea los 16 SKU mapeando cada `slug` de `lib/products.ts` a un producto Printful.
3. Implementa en `lib/printful.ts` una función `createPrintfulOrder(order)` y llámala al final de `handleCheckoutCompleted` del webhook Stripe.

Mientras tanto, puedes operar **manualmente**: al recibir email de pedido, lo creas a mano en Printful copiando dirección y SKUs del dashboard `/admin/orders`.

---

## Checklist GO-LIVE

Consulta `GO-LIVE.md` para la lista paso a paso de qué configurar el día del lanzamiento.

---

## Notas Next.js 16

Este proyecto usa **Next.js 16** con React 19, App Router y Tailwind v4. Hay breaking changes respecto a Next 14/15:

- `searchParams` y `params` son `Promise<...>` y deben hacerse `await` (ya aplicado).
- Tailwind v4 usa `@import "tailwindcss"` y `@theme inline` en `globals.css` (sin `tailwind.config.ts`).
- Las route types se generan automáticamente.

Si encuentras un comportamiento inesperado, mira `node_modules/next/dist/docs/` para la doc de la versión instalada.
