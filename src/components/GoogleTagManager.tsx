"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { AW_ID, GTM_ID } from "@/lib/analytics";
import {
  analyticsAllowed,
  COOKIE_CONSENT_EVENT,
  readCookieConsent,
} from "@/lib/cookieConsent";

/**
 * GTM-M3WMD66Z + Google Ads AW-18539496369.
 * Loads only after analytics cookies are accepted.
 * Consent Mode is updated to granted at load (user already opted in).
 */
export function GoogleTagManager({
  gtmId = GTM_ID,
  adsId = AW_ID,
}: {
  gtmId?: string;
  adsId?: string;
}) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    function sync() {
      setEnabled(analyticsAllowed(readCookieConsent()));
    }
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  if (!enabled) return null;
  const resolvedGtm = gtmId.trim();
  const resolvedAds = adsId.trim();
  if (!resolvedGtm && !resolvedAds) return null;

  return (
    <>
      <Script id="google-gtm" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('consent', 'update', {
            ad_storage: 'granted',
            ad_user_data: 'granted',
            ad_personalization: 'granted',
            analytics_storage: 'granted'
          });
        `}
      </Script>
      {resolvedGtm ? (
        <Script
          id="google-gtm-src"
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtm.js?id=${resolvedGtm}`}
        />
      ) : null}
      {resolvedAds ? (
        <Script
          id="google-gtag"
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${resolvedAds}`}
        />
      ) : null}
      {resolvedAds ? (
        <Script id="google-gtag-init" strategy="afterInteractive">
          {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${resolvedAds}', { allow_enhanced_conversions: true });
        `}
        </Script>
      ) : null}
    </>
  );
}
