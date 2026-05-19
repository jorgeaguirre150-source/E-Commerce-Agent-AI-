"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Fires a /api/track event on every client-side navigation.
 * The server reads/sets the pwt_sid cookie and inserts into traffic_events.
 *
 * The fetch is delayed (requestIdleCallback / setTimeout) and uses keepalive=false
 * so it does not block Chromium's "page idle" signal — important for both
 * screenshot capture and Core Web Vitals.
 */
export function TrackPageView() {
  const pathname = usePathname();
  const search = useSearchParams();

  useEffect(() => {
    const source =
      search.get("utm_source") ??
      search.get("ref") ??
      (document.referrer ? hostnameOf(document.referrer) : null);

    const send = () =>
      fetch("/api/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          event: "pageview",
          path: pathname,
          referrer: document.referrer || null,
          source,
        }),
      }).catch(() => {});

    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (typeof w.requestIdleCallback === "function") {
      w.requestIdleCallback(send);
    } else {
      setTimeout(send, 500);
    }
  }, [pathname, search]);

  return null;
}

function hostnameOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
