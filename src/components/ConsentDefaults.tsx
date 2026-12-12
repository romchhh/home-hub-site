import Script from "next/script";

/**
 * Consent Mode v2 defaults (denied) before any Google tags load.
 * Updated to granted only after the visitor accepts analytics cookies.
 */
export function ConsentDefaults() {
  return (
    <Script id="google-consent-default" strategy="beforeInteractive">
      {`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        gtag('consent', 'default', {
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          analytics_storage: 'denied',
          wait_for_update: 500
        });
      `}
    </Script>
  );
}
