import Script from "next/script";

/**
 * Records Back/Forward before Next.js handles it. Next.js renders the page inside
 * its own popstate listener, so a listener added from a component learns about the
 * press only after the new page is on screen.
 */
export function HistoryMarker() {
  return (
    <Script id="hh-history-marker" strategy="beforeInteractive">
      {`window.addEventListener('popstate',function(){window.__hhPopTarget=location.pathname+location.search},true);`}
    </Script>
  );
}
