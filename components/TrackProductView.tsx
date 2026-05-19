"use client";

import { useEffect } from "react";

export function TrackProductView({
  slug,
  valueCents,
}: {
  slug: string;
  valueCents: number;
}) {
  useEffect(() => {
    fetch("/api/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ event: "view_product", productSlug: slug, valueCents }),
      keepalive: true,
    }).catch(() => {});
  }, [slug, valueCents]);
  return null;
}
