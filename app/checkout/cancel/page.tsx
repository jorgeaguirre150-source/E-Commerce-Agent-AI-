import { XCircle } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Pago cancelado" };

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <XCircle className="mx-auto h-16 w-16 text-zinc-400" />
      <h1 className="mt-6 text-3xl font-bold">Pago cancelado</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Tu carrito sigue intacto. Puedes volver cuando quieras y completar la compra.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link
          href="/shop"
          className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900"
        >
          Volver a la tienda
        </Link>
      </div>
    </div>
  );
}
