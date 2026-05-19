# Pawtrait Club — Checklist GO-LIVE

Lista cronológica para pasar de localhost a recibir dinero real. Se ejecuta una sola vez. Tiempo estimado: 2-3 horas de trabajo administrativo + 24h de espera (verificación Stripe / DNS).

---

## D-2 · Cuentas (todas gratuitas)

- [ ] **Stripe** — https://dashboard.stripe.com/register
  - País de la cuenta: España (o el que corresponda).
  - Activa "Stripe Tax" más adelante si vendes a varios países UE.
  - Tras verificación, copia `sk_live_...` y `pk_live_...`.
- [ ] **Printful** — https://www.printful.com/auth/register
  - Tienda "Manual order / API platform" (sin Shopify).
  - Conecta cuenta bancaria para descontar costes de producción.
- [ ] **Vercel** — https://vercel.com/signup (con tu cuenta GitHub).
- [ ] **Cloudflare** — https://dash.cloudflare.com/sign-up (para DNS gratis).
- [ ] **Resend** — https://resend.com/signup (opcional, 100 emails/día gratis para confirmaciones).
- [ ] **Turso** — https://turso.tech (para migrar SQLite a remoto, free tier).

## D-1 · Dominio

- [ ] Compra dominio (~9 €/año). Sugerencias:
  - `pawtrait.club`, `pawtrait.shop`, `mi-perro-arte.com`.
  - Registradores recomendados: **Cloudflare Registrar** (precio coste, sin upsells) o **Porkbun**.
- [ ] Transfiere DNS a Cloudflare (5 minutos).

## D-1 · Catálogo Printful

- [ ] Crea los 16 SKU en Printful, mapeando cada `slug` de `lib/products.ts` a un producto Printful.
- [ ] Sube tus diseños (los reemplazaremos por arte IA propio en Fase 2).
- [ ] Verifica costes reales y actualiza `cogsCents` en `lib/products.ts` si difieren.
- [ ] Pide muestra física de cada categoría (1 camiseta, 1 sudadera, 1 taza, 1 póster) para fotos UGC reales.

## D-0 · Deploy

```bash
cd pawtrait-club
git init && git add -A && git commit -m "Pawtrait Club initial"
gh repo create pawtrait-club --private --source=. --push
vercel --prod
```

- [ ] En Vercel → Settings → Environment Variables, añade:
  - `NEXT_PUBLIC_SITE_URL` = `https://pawtrait.club`
  - `STRIPE_SECRET_KEY` = `sk_live_...`
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` = `pk_live_...`
  - `STRIPE_WEBHOOK_SECRET` = (se rellena en el siguiente paso)
  - `ADMIN_PASSWORD` = (una contraseña fuerte)
- [ ] **Migra SQLite → Turso** (filesystem Vercel es read-only):
  - `turso db create pawtrait`
  - Cambia `lib/db.ts` a usar `@libsql/client` con `DATABASE_URL` + `DATABASE_AUTH_TOKEN`.
  - (Issue separado: ver TODO en `lib/db.ts`.)
- [ ] Conecta dominio en Vercel → Settings → Domains → añade `pawtrait.club` y `www.pawtrait.club`.

## D-0 · Stripe webhook producción

- [ ] Stripe Dashboard → Developers → Webhooks → Add endpoint
  - URL: `https://pawtrait.club/api/webhooks/stripe`
  - Eventos: `checkout.session.completed`, `charge.refunded`
- [ ] Copia el "Signing secret" (`whsec_...`) y pégalo en Vercel como `STRIPE_WEBHOOK_SECRET`.
- [ ] Redeploy (`vercel --prod`) para aplicar la nueva env var.
- [ ] Prueba real: hacer compra con tarjeta propia 1 € → verificar que llega a `/admin/orders` y al banco.

## D-0 · Legal mínimo viable

- [ ] Página de **Aviso legal** (titular, NIF, contacto).
- [ ] Página de **Política de privacidad** (datos que recoges, base legal, derechos GDPR).
- [ ] Página de **Términos de venta** (envíos, devoluciones 14 días por ley UE, garantía).
- [ ] Banner de cookies (Cookiebot free tier o consentmanager.net).
- [ ] Email para soporte (`hola@pawtrait.club`) — alias en tu proveedor de dominio.

## D-0 · Analítica externa (opcional pero recomendado)

- [ ] **Plausible** (self-host gratis en Vercel) o **Cloudflare Web Analytics** (gratis sin cookies).
- [ ] Conecta **Meta Pixel** y **TikTok Pixel** (preparado para Fase 2 cuando inviertas en ads).

---

## Marketing — primer push 100% orgánico

- [ ] 1 cuenta TikTok marca + 1 cuenta TikTok creator por raza (Border, Galgo, Maltés, Schnauzer).
- [ ] 1 cuenta Instagram con bio enlazando a `pawtrait.club?utm_source=instagram`.
- [ ] Pinterest empresa, sube los 16 mockups de productos como pins.
- [ ] Etsy shop con los 12 productos top.
- [ ] Calendario contenido: **3 vídeos/día/raza** durante 14 días = 168 vídeos. Plantillas en `MARKETING.md` (pendiente).

---

## Hito de Fase 1 — 10.000 €/mes

Cuando el dashboard `/admin` muestre **≥ 5.000 €/MTD** durante 4 semanas seguidas:

1. Pedir presupuesto al CEO (este repo).
2. Plan de inversión propuesto (Meta Ads + TikTok Ads + Canva Pro + dominio premium si toca).
3. Pasar a Fase 2 — escalado pagado.
