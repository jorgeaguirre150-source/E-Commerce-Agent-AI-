import Stripe from "stripe";

/**
 * Server-side Stripe client. Keep the secret key on the server only.
 * Returns null at module level so dev still boots without a key set.
 */
const secret = process.env.STRIPE_SECRET_KEY;

export const stripe: Stripe | null = secret
  ? new Stripe(secret, {
      // Use the SDK's default apiVersion (pinned by the installed @types/stripe version).
      typescript: true,
      appInfo: { name: "pawtrait-club", version: "0.1.0" },
    })
  : null;

export function assertStripe(): Stripe {
  if (!stripe) {
    throw new Error(
      "Stripe is not configured. Set STRIPE_SECRET_KEY in .env.local — see .env.example.",
    );
  }
  return stripe;
}
