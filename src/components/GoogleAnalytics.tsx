"use client";

import { GoogleAnalytics as NextGoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";
import { useEffect, useState } from "react";
import {
  analyticsAllowed,
  COOKIE_CONSENT_EVENT,
  readCookieConsent,
} from "@/lib/cookieConsent";

/** Main GA4 measurement ID for stream “home” (https://home-hub.se). */
export const GA_MEASUREMENT_ID = "G-BRDQP3CR67";

/** Reads "G-AAA, G-BBB"; anything that is not a GA4 ID is dropped. */
export function parseGaIds(raw: string): string[] {
  const ids = raw.split(/[\s,;]+/).filter((id) => /^G-[A-Z0-9]+$/.test(id));
  return [...new Set(ids)];
}

/**
 * Loads GA4 only after the visitor accepts analytics cookies.
 * Placed in the root layout so it is not nested inside client providers incorrectly.
 */
export function GoogleAnalytics({ gaId = GA_MEASUREMENT_ID }: { gaId?: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    function sync() {
      setEnabled(analyticsAllowed(readCookieConsent()));
    }
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  const [mainId, ...extraIds] = parseGaIds(gaId);
  if (!enabled || !mainId) return null;
  return (
    <>
      <NextGoogleAnalytics gaId={mainId} />
      {extraIds.map((id) => (
        <Script key={id} id={`ga4-extra-${id}`} strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${id}');
          `}
        </Script>
      ))}
    </>
  );
}
