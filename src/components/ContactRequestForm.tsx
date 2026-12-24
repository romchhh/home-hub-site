"use client";

import { useParams, useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import type { Dictionary } from "@/dictionaries";
import type { ContactMessengerLink } from "@/lib/contactInfo";
import { isLocale, localePath, type Locale } from "@/lib/i18n";
import {
  normalizeRequestOpen,
  type RequestOpenOptions,
} from "@/lib/requestOpen";
import { trackLeadFormSubmit } from "@/lib/analytics";
import { captureAttributionFromLocation } from "@/lib/attribution";
import { firstVisitDate, SHOWROOM_OPENS_ON, visitTimes } from "@/lib/showroomVisit";
import { ArrowIcon } from "./ArrowIcon";
import { ContactMessengers } from "./ContactMessengers";

export function ContactRequestForm({
  dict,
  prefill = "",
  options,
  messengers = [],
  showMessengers = true,
  /** Expand the success state to fill the parent (modal sheet). */
  fillSuccess = false,
  onSuccess,
  onDismiss,
}: {
  dict: Dictionary;
  /** @deprecated prefer `options.model` */
  prefill?: string;
  options?: string | RequestOpenOptions;
  messengers?: ContactMessengerLink[];
  showMessengers?: boolean;
  fillSuccess?: boolean;
  onSuccess?: () => void;
  onDismiss?: () => void;
}) {
  const r = dict.request;
  const router = useRouter();
  const params = useParams();
  const localeParam = typeof params?.locale === "string" ? params.locale : "sv";
  const locale: Locale = isLocale(localeParam) ? localeParam : "sv";
  const resolved = useMemo(
    () =>
      normalizeRequestOpen(
        options ?? (prefill ? { model: prefill, intent: "model" } : undefined),
      ),
    [options, prefill],
  );
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [sending, setSending] = useState(false);
  const [consent, setConsent] = useState(false);
  const formId = useId();
  const isVisit = resolved.intent === "visit";
  const [visitDate, setVisitDate] = useState("");
  const times = visitTimes(visitDate);
  const visitHint =
    firstVisitDate() === SHOWROOM_OPENS_ON ? `${r.visitOpening} ${r.visitHint}` : r.visitHint;

  const lead = useMemo(() => {
    if (resolved.intent === "visit") {
      return resolved.model ? r.leadVisitNamed.replace("{model}", resolved.model) : r.leadVisit;
    }
    if (resolved.intent === "model" && resolved.model) {
      return r.leadModelNamed.replace("{model}", resolved.model);
    }
    if (resolved.intent === "model") return r.leadModel;
    if (resolved.intent === "project") return r.leadProject;
    return r.lead;
  }, [resolved, r]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const model = (data.get("model") as string) || resolved.model || "";
    const source = (data.get("source") as string) || resolved.source || "";
    const visit = isVisit
      ? `${r.visitSummary}: ${data.get("visitDate")} ${data.get("visitTime")}`
      : "";
    const message = [visit, String(data.get("message") || "").trim()].filter(Boolean).join("\n\n");
    const attribution = captureAttributionFromLocation();
    setSending(true);
    setStatus("idle");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          model,
          message,
          source,
          consent: data.get("consent") === "on",
          ...attribution,
          page_url: attribution.page_url || window.location.href,
        }),
      });
      if (!res.ok) throw new Error("failed");
      const email = String(data.get("email") || "");
      const phone = String(data.get("phone") || "");
      // Conversion only after a successful API response (not on click / page load).
      trackLeadFormSubmit({
        model: model || undefined,
        source: source || undefined,
        intent: resolved.intent,
        email,
        phone,
      });
      form.reset();
      setConsent(false);
      onDismiss?.();
      onSuccess?.();
      router.push(localePath(locale, "/tack"));
    } catch {
      setStatus("error");
      setSending(false);
    }
  }

  if (status === "success") {
    return (
      <div
        className={`contact-form-success${fillSuccess ? " contact-form-success--fill" : ""}`}
        role="status"
      >
        <p className="contact-form-success-message">{r.saved}</p>
        {r.note ? <p className="contact-form-success-note">{r.note}</p> : null}
        {onDismiss ? (
          <button type="button" className="contact-form-success-close" onClick={onDismiss}>
            {dict.nav.close}
          </button>
        ) : null}
        {showMessengers ? (
          <ContactMessengers dict={dict} messengers={messengers} />
        ) : null}
      </div>
    );
  }

  return (
    <form className="contact-request-form" onSubmit={handleSubmit}>
      <p className="contact-form-lead">{lead}</p>
      {resolved.model ? <input type="hidden" name="model" value={resolved.model} /> : null}
      {resolved.source ? <input type="hidden" name="source" value={resolved.source} /> : null}
      <label className="sr-only" htmlFor={`${formId}-name`}>
        {r.name}
      </label>
      <input
        id={`${formId}-name`}
        name="name"
        autoComplete="name"
        required
        className="contact-field"
        placeholder={r.namePlaceholder}
        aria-label={r.name}
      />
      <label className="sr-only" htmlFor={`${formId}-phone`}>
        {r.phoneLabel}
      </label>
      <input
        id={`${formId}-phone`}
        name="phone"
        type="tel"
        autoComplete="tel"
        required
        className="contact-field"
        placeholder={r.phonePlaceholder}
        aria-label={r.phoneLabel}
      />
      <label className="sr-only" htmlFor={`${formId}-email`}>
        {r.emailLabel}
      </label>
      <input
        id={`${formId}-email`}
        name="email"
        type="email"
        autoComplete="email"
        required
        className="contact-field"
        placeholder={r.emailPlaceholder}
        aria-label={r.emailLabel}
      />
      {isVisit ? (
        <div className="contact-visit-fields">
          <label>
            {r.visitDate}
            <input
              name="visitDate"
              type="date"
              required
              min={firstVisitDate()}
              className="contact-field"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
            />
          </label>
          <label>
            {r.visitTime}
            <select name="visitTime" required className="contact-field" disabled={times.length === 0}>
              {times.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </label>
          <p className="contact-form-note" role="status">
            {visitDate && times.length === 0 ? r.visitClosed : visitHint}
          </p>
        </div>
      ) : null}
      <label className="sr-only" htmlFor={`${formId}-message`}>
        {r.messageLabel}
      </label>
      <textarea
        id={`${formId}-message`}
        name="message"
        rows={4}
        className="contact-field contact-field--textarea"
        placeholder={r.messagePlaceholder}
        aria-label={r.messageLabel}
      />
      <label className="contact-consent">
        <input
          type="checkbox"
          name="consent"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
        />
        <span>{r.consentLabel}</span>
      </label>
      <button type="submit" className="contact-form-submit" disabled={sending || !consent || (isVisit && times.length === 0)}>
        <span>{sending ? "…" : r.submit}</span>
        <ArrowIcon className="contact-form-submit-arrow" />
      </button>
      <p className="contact-form-note">{r.note}</p>
      {status === "error" ? (
        <p className="contact-form-status contact-form-status--error" role="alert">
          {r.error}
        </p>
      ) : null}
      {showMessengers ? (
        <ContactMessengers dict={dict} messengers={messengers} />
      ) : null}
    </form>
  );
}
