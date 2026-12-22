"use client";

import { openCookieSettings } from "@/lib/cookieConsent";

export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button type="button" className="footer-cookie-settings" onClick={openCookieSettings}>
      {label}
    </button>
  );
}
