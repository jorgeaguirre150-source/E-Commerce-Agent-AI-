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
const studioName = process.env.NEXT_PUBLIC_STUDIO_NAME ?? "Aguirre Studio";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${studioName} — Marcas de nicho construidas para escalar`,
    template: `%s · ${studioName}`,
  },
  description:
    "Laboratorio multi-marca de e-commerce. Producción bajo demanda en Europa.",
  openGraph: {
    title: studioName,
    description: "Laboratorio multi-marca de e-commerce.",
    url: siteUrl,
    siteName: studioName,
    locale: "es_ES",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: studioName },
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
