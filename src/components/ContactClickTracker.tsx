"use client";

import { useEffect } from "react";
import { trackContactClick } from "@/lib/analytics";
import { contactMethodFromHref, trackMetaContact } from "@/lib/metaPixel";

/** One listener for the whole page, so the WhatsApp button added by GTM is covered too. */
export function ContactClickTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const method = contactMethodFromHref(link?.getAttribute("href") ?? "");
      if (!method) return;
      trackMetaContact(method);
      trackContactClick(method, link?.getAttribute("data-model") ?? undefined);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
