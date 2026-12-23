"use client";

import { useState } from "react";
import type { CampaignBannerStored, HomepageContentStored } from "@/lib/siteContent";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#3c2412] focus:ring-3 focus:ring-[#3c2412]/12";

function emptyCampaign(): CampaignBannerStored {
  return {
    id: `campaign-${Date.now()}`,
    active: false,
    startsAt: "",
    endsAt: "",
    textSv: "",
    textEn: "",
    href: "/offers",
    ctaSv: "Läs mer",
    ctaEn: "Read more",
  };
}

export default function ContentForm({
  initialHomepage,
  initialCampaigns,
}: {
  initialHomepage: HomepageContentStored;
  initialCampaigns: CampaignBannerStored[];
}) {
  const [homepage, setHomepage] = useState(initialHomepage);
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateHome<K extends keyof HomepageContentStored>(
    key: K,
    value: HomepageContentStored[K],
  ) {
    setHomepage((prev) => ({ ...prev, [key]: value }));
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ homepage, campaigns }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }
      if (data.homepage) setHomepage(data.homepage);
      if (data.campaigns) setCampaigns(data.campaigns);
      setMessage("Homepage and campaign banners saved.");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSave} className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Homepage hero</h2>
          <p className="mt-1 text-sm text-gray-500">
            H1 is split into a main line and an emphasised line. Leave a field empty to keep the built-in default.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["heroTitleSv", "H1 (SV)"],
              ["heroTitleEmSv", "H1 emphasis (SV)"],
              ["heroCtaSv", "CTA (SV)"],
              ["heroTitleEn", "H1 (EN)"],
              ["heroTitleEmEn", "H1 emphasis (EN)"],
              ["heroCtaEn", "CTA (EN)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
                {label}
              </span>
              <input
                className={fieldClass}
                value={homepage[key]}
                onChange={(e) => updateHome(key, e.target.value)}
              />
            </label>
          ))}
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
              Lead (SV)
            </span>
            <textarea
              className={`${fieldClass} min-h-24`}
              value={homepage.heroLeadSv}
              onChange={(e) => updateHome("heroLeadSv", e.target.value)}
            />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
              Lead (EN)
            </span>
            <textarea
              className={`${fieldClass} min-h-24`}
              value={homepage.heroLeadEn}
              onChange={(e) => updateHome("heroLeadEn", e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Handles band</h2>
          <p className="mt-1 text-sm text-gray-500">
            The “Design du kan känna.” section on the homepage.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["handlesTitleSv", "Title (SV)"],
              ["handlesTitleEmSv", "Title emphasis (SV)"],
              ["handlesCtaSv", "CTA (SV)"],
              ["handlesTitleEn", "Title (EN)"],
              ["handlesTitleEmEn", "Title emphasis (EN)"],
              ["handlesCtaEn", "CTA (EN)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
                {label}
              </span>
              <input
                className={fieldClass}
                value={homepage[key]}
                onChange={(e) => updateHome(key, e.target.value)}
              />
            </label>
          ))}
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
              Body (SV)
            </span>
            <textarea
              className={`${fieldClass} min-h-28`}
              value={homepage.handlesTextSv}
              onChange={(e) => updateHome("handlesTextSv", e.target.value)}
            />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
              Body (EN)
            </span>
            <textarea
              className={`${fieldClass} min-h-28`}
              value={homepage.handlesTextEn}
              onChange={(e) => updateHome("handlesTextEn", e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Announcement banners</h2>
            <p className="mt-1 text-sm text-gray-500">
              Active banners within their start/end dates appear above the site header. The first visible banner is shown.
            </p>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={() => setCampaigns((prev) => [...prev, emptyCampaign()])}
          >
            Add banner
          </button>
        </div>
        {campaigns.length === 0 ? (
          <p className="text-sm text-gray-500">No banners yet.</p>
        ) : (
          campaigns.map((campaign, index) => (
            <div key={campaign.id} className="space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={campaign.active}
                    onChange={(e) =>
                      setCampaigns((prev) =>
                        prev.map((row, i) =>
                          i === index ? { ...row, active: e.target.checked } : row,
                        ),
                      )
                    }
                  />
                  Active
                </label>
                <button
                  type="button"
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  onClick={() => setCampaigns((prev) => prev.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  className={fieldClass}
                  type="date"
                  value={campaign.startsAt}
                  onChange={(e) =>
                    setCampaigns((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, startsAt: e.target.value } : row,
                      ),
                    )
                  }
                />
                <input
                  className={fieldClass}
                  type="date"
                  value={campaign.endsAt}
                  onChange={(e) =>
                    setCampaigns((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, endsAt: e.target.value } : row,
                      ),
                    )
                  }
                />
                <textarea
                  className={`${fieldClass} min-h-20`}
                  placeholder="Text (SV)"
                  value={campaign.textSv}
                  onChange={(e) =>
                    setCampaigns((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, textSv: e.target.value } : row,
                      ),
                    )
                  }
                />
                <textarea
                  className={`${fieldClass} min-h-20`}
                  placeholder="Text (EN)"
                  value={campaign.textEn}
                  onChange={(e) =>
                    setCampaigns((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, textEn: e.target.value } : row,
                      ),
                    )
                  }
                />
                <input
                  className={fieldClass}
                  placeholder="Link, e.g. /offers"
                  value={campaign.href}
                  onChange={(e) =>
                    setCampaigns((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, href: e.target.value } : row,
                      ),
                    )
                  }
                />
                <input
                  className={fieldClass}
                  placeholder="CTA (SV)"
                  value={campaign.ctaSv}
                  onChange={(e) =>
                    setCampaigns((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, ctaSv: e.target.value } : row,
                      ),
                    )
                  }
                />
                <input
                  className={fieldClass}
                  placeholder="CTA (EN)"
                  value={campaign.ctaEn}
                  onChange={(e) =>
                    setCampaigns((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, ctaEn: e.target.value } : row,
                      ),
                    )
                  }
                />
              </div>
            </div>
          ))
        )}
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
          {saving ? "Saving…" : "Save site content"}
        </button>
        {message ? <span className="text-sm text-green-700">{message}</span> : null}
        {error ? <span className="text-sm text-red-600">{error}</span> : null}
      </div>
    </form>
  );
}
