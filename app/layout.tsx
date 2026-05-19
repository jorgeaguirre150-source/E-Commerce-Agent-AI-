import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { TrackPageView } from "@/components/TrackPageView";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pawtrait Club — Retratos de tu raza, hechos arte",
    template: "%s · Pawtrait Club",
  },
  description:
    "Camisetas, sudaderas, tazas y pósters con retratos exclusivos de la raza de tu perro. Diseños únicos generados con IA. Envío UE 3-5 días.",
  keywords: [
    "regalo border collie",
    "camiseta galgo",
    "taza maltés",
    "regalo schnauzer",
    "póster perro raza",
    "retrato perro personalizado",
  ],
  openGraph: {
    title: "Pawtrait Club — Retratos de tu raza, hechos arte",
    description:
      "Camisetas, sudaderas, tazas y pósters con retratos exclusivos por raza. Envío UE 3-5 días.",
    url: siteUrl,
    siteName: "Pawtrait Club",
    locale: "es_ES",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Pawtrait Club" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        {/* Suspense required: useSearchParams forces client-side bailout. */}
        <Suspense fallback={null}>
          <TrackPageView />
        </Suspense>
      </body>
    </html>
  );
}
