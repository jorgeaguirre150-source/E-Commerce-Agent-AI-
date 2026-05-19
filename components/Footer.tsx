import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-zinc-50 py-10 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 sm:grid-cols-4 sm:px-6">
        <div>
          <h4 className="mb-3 font-semibold text-zinc-900 dark:text-white">Pawtrait Club</h4>
          <p>Retratos de tu raza, hechos arte. Envío UE en 3-5 días.</p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-zinc-900 dark:text-white">Tienda</h4>
          <ul className="space-y-1">
            <li><Link href="/shop">Todos los productos</Link></li>
            <li><Link href="/shop?breed=border-collie">Border Collie</Link></li>
            <li><Link href="/shop?breed=galgo-espanol">Galgo Español</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-zinc-900 dark:text-white">Soporte</h4>
          <ul className="space-y-1">
            <li>Envíos y devoluciones</li>
            <li>Guía de tallas</li>
            <li>Contacto</li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-zinc-900 dark:text-white">Legal</h4>
          <ul className="space-y-1">
            <li>Términos</li>
            <li>Privacidad</li>
            <li>Cookies</li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-6xl px-4 text-xs sm:px-6">
        © {new Date().getFullYear()} Pawtrait Club. Producto fabricado bajo demanda en Europa.
      </div>
    </footer>
  );
}
