import { notFound } from "next/navigation";
import { brandBySlug } from "@/lib/brands";

/**
 * Brand context layout. Its only job here is to validate that the brand
 * slug exists. Brand-specific theming is read inline by each page from
 * brandBySlug(slug) — keeps server/client boundary clean.
 */
export default async function BrandLayout({
  params,
  children,
}: {
  params: Promise<{ brand: string }>;
  children: React.ReactNode;
}) {
  const { brand } = await params;
  if (!brandBySlug(brand)) notFound();
  return <>{children}</>;
}
