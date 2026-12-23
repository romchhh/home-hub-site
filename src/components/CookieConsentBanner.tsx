"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Dictionary } from "@/dictionaries";
import {
  COOKIE_CONSENT_EVENT,
  COOKIE_SETTINGS_EVENT,
  readCookieConsent,
  stopTracking,
  writeCookieConsent,
  type CookieConsent,
} from "@/lib/cookieConsent";
import { localePath, type Locale } from "@/lib/i18n";

function subscribe(onStoreChange: () => void) {
  window.addEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getConsentSnapshot() {
  return readCookieConsent();
}

function getServerConsentSnapshot() {
  return "pending" as const;
}

export function CookieConsentBanner({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const consent = useSyncExternalStore(
    subscribe,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );
  const [reopened, setReopened] = useState(false);
  const visible = consent === null || reopened;

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, open);
  }, []);
  const c = dict.cookieBanner;

  useEffect(() => {
    document.body.classList.toggle("cookie-banner-open", visible);
    return () => document.body.classList.remove("cookie-banner-open");
  }, [visible]);

  function choose(value: CookieConsent) {
    const withdrawn = consent === "all" && value === "essential";
    writeCookieConsent(value);
    setReopened(false);
    if (withdrawn) stopTracking();
  }

  if (!visible) return null;

  return (
    <div
      className="cookie-banner"
      role="dialog"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-desc"
      aria-live="polite"
    >
      <div className="cookie-banner-inner">
        <div className="cookie-banner-copy">
          <h2 id="cookie-banner-title" className="cookie-banner-title">
            {c.title}
          </h2>
          <p id="cookie-banner-desc" className="cookie-banner-text">
            {c.text}{" "}
            <Link href={localePath(locale, "/cookies")} className="cookie-banner-link">
              {c.learnMore}
            </Link>
          </p>
        </div>
        <div className="cookie-banner-actions">
          <button
            type="button"
            className="cookie-banner-btn cookie-banner-btn--ghost"
            onClick={() => choose("essential")}
          >
            {c.essentialOnly}
          </button>
          <button
            type="button"
            className="cookie-banner-btn cookie-banner-btn--solid"
            onClick={() => choose("all")}
          >
            {c.acceptAll}
          </button>
        </div>
      </div>
    </div>
  );
}
