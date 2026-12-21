"use client";

import { useState } from "react";
import type { CheckoutSettingsStored } from "@/lib/checkoutSettings";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#3c2412] focus:ring-3 focus:ring-[#3c2412]/12";

export default function CheckoutSettingsForm({
  initial,
  adminDbEnabled,
}: {
  initial: CheckoutSettingsStored;
  adminDbEnabled: boolean;
}) {
  const [settings, setSettings] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function update<K extends keyof CheckoutSettingsStored>(
    key: K,
    value: CheckoutSettingsStored[K],
  ) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkout_settings: settings }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }
      if (data.checkout_settings) setSettings(data.checkout_settings);
      setMessage("Checkout settings saved.");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6"
    >
      <div>
        <h2 className="text-base font-semibold text-gray-900">Checkout & cart</h2>
        <p className="mt-1 text-sm text-gray-500">
          Turn the cart and buy buttons on or off site-wide, and edit pickup,
          home delivery and invoice text without a code deploy.
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
        <input
          type="checkbox"
          className="size-4 accent-[#3c2412]"
          checked={settings.cartEnabled}
          onChange={(e) => update("cartEnabled", e.target.checked)}
        />
        Enable cart, Add to cart and Buy now
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-800 sm:col-span-2">
          <input
            type="checkbox"
            className="size-4 accent-[#3c2412]"
            checked={settings.pickupEnabled}
            onChange={(e) => update("pickupEnabled", e.target.checked)}
          />
          Enable showroom pickup
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Pickup label (SV)
          </span>
          <input
            className={fieldClass}
            value={settings.pickupLabelSv}
            onChange={(e) => update("pickupLabelSv", e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Pickup label (EN)
          </span>
          <input
            className={fieldClass}
            value={settings.pickupLabelEn}
            onChange={(e) => update("pickupLabelEn", e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Pickup price (SEK)
          </span>
          <input
            type="number"
            min={0}
            className={fieldClass}
            value={settings.pickupPriceSek}
            onChange={(e) => update("pickupPriceSek", Number(e.target.value) || 0)}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-800 sm:col-span-2">
          <input
            type="checkbox"
            className="size-4 accent-[#3c2412]"
            checked={settings.deliveryEnabled}
            onChange={(e) => update("deliveryEnabled", e.target.checked)}
          />
          Enable home delivery
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Delivery label (SV)
          </span>
          <input
            className={fieldClass}
            value={settings.deliveryLabelSv}
            onChange={(e) => update("deliveryLabelSv", e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Delivery label (EN)
          </span>
          <input
            className={fieldClass}
            value={settings.deliveryLabelEn}
            onChange={(e) => update("deliveryLabelEn", e.target.value)}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Delivery price (SEK)
          </span>
          <input
            type="number"
            min={0}
            className={fieldClass}
            value={settings.deliveryPriceSek ?? ""}
            placeholder="Leave empty to confirm the fee in the order confirmation"
            onChange={(e) =>
              update(
                "deliveryPriceSek",
                e.target.value === "" ? null : Number(e.target.value) || 0,
              )
            }
          />
          <span className="mt-1 block text-xs text-gray-500">
            Leave empty if the delivery cost depends on order size and is confirmed later.
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Delivery note (SV)
          </span>
          <textarea
            rows={3}
            className={fieldClass}
            value={settings.deliveryNoteSv}
            onChange={(e) => update("deliveryNoteSv", e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Delivery note (EN)
          </span>
          <textarea
            rows={3}
            className={fieldClass}
            value={settings.deliveryNoteEn}
            onChange={(e) => update("deliveryNoteEn", e.target.value)}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Invoice payment days
          </span>
          <input
            type="number"
            min={1}
            className={fieldClass}
            value={settings.invoiceDays}
            onChange={(e) => update("invoiceDays", Number(e.target.value) || 14)}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Invoice note (SV)
          </span>
          <textarea
            rows={2}
            className={fieldClass}
            value={settings.invoiceNoteSv}
            onChange={(e) => update("invoiceNoteSv", e.target.value)}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            Invoice note (EN)
          </span>
          <textarea
            rows={2}
            className={fieldClass}
            value={settings.invoiceNoteEn}
            onChange={(e) => update("invoiceNoteEn", e.target.value)}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving || !adminDbEnabled}
          className="admin-btn admin-btn-primary"
        >
          {saving ? "Saving…" : "Save checkout settings"}
        </button>
        {!adminDbEnabled ? (
          <span className="text-sm text-amber-700">
            Admin database is off — checkout settings cannot be saved.
          </span>
        ) : null}
        {message ? (
          <span className="text-sm text-green-700" role="status">
            {message}
          </span>
        ) : null}
        {error ? (
          <span className="text-sm text-red-600" role="alert">
            {error}
          </span>
        ) : null}
      </div>
    </form>
  );
}
