import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";

export const metadata = { title: "Pedido confirmado" };

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <ClearCartOnMount />
      <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
      <h1 className="mt-6 text-3xl font-bold">¡Pedido confirmado!</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Recibirás un email con el resumen y, en cuanto entre en producción, el código de seguimiento.
        Producción 24-72h + envío 3-5 días en UE.
      </p>
      {params.session_id && (
        <p className="mt-4 text-xs text-zinc-400">Referencia: {params.session_id}</p>
      )}
      <div className="mt-8 flex justify-center gap-3">
        <Link
          href="/shop"
          className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900"
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  );
}
