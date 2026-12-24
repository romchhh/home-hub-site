"use client";

import { useState } from "react";
import type { RedirectRule } from "@/lib/redirects";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#3c2412] focus:ring-3 focus:ring-[#3c2412]/12";

export default function RedirectsManager({ initial }: { initial: RedirectRule[] }) {
  const [rules, setRules] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function update(index: number, patch: Partial<RedirectRule>) {
    setRules((prev) => prev.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/redirects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ redirects: rules }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }
      setRules(data.redirects);
      setMessage("Redirects saved.");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6">
      <div>
        <h2 className="text-base font-semibold text-gray-900">301 redirects</h2>
        <p className="mt-1 text-sm text-gray-500">
          Send an old address to a new one, for example /sv/old-page → /sv/catalog.
          Browsers remember a 301, so check the new address before saving.
        </p>
      </div>

      {rules.length === 0 ? <p className="text-sm text-gray-500">No redirects yet.</p> : null}
      {rules.map((rule, index) => (
        <div key={index} className="grid items-center gap-3 md:grid-cols-[1fr_1fr_auto_auto]">
          <input
            className={fieldClass}
            aria-label={`Old address ${index + 1}`}
            placeholder="/sv/old-page"
            value={rule.from}
            onChange={(e) => update(index, { from: e.target.value })}
          />
          <input
            className={fieldClass}
            aria-label={`New address ${index + 1}`}
            placeholder="/sv/catalog"
            value={rule.to}
            onChange={(e) => update(index, { to: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm text-gray-800">
            <input
              type="checkbox"
              className="size-4 accent-[#3c2412]"
              checked={rule.active}
              onChange={(e) => update(index, { active: e.target.checked })}
            />
            Active
          </label>
          <button
            type="button"
            className="text-sm text-red-700 hover:underline"
            onClick={() => setRules((prev) => prev.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}

      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      {message ? <p role="status" className="text-sm text-green-700">{message}</p> : null}

      <div className="flex gap-3">
        <button
          type="button"
          className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
          onClick={() => setRules((prev) => [...prev, { from: "", to: "", active: true }])}
        >
          Add redirect
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#3c2412] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
