"use client";

import { useState } from "react";
import {
  SEO_PAGE_KEYS,
  type AnalyticsSettingsStored,
  type CrawlFilesStored,
  type PageSeoStored,
  type SeoPagesStored,
} from "@/lib/siteContent";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#3c2412] focus:ring-3 focus:ring-[#3c2412]/12";

export default function SeoForm({
  initialAnalytics,
  initialPages,
  initialCrawl,
}: {
  initialAnalytics: AnalyticsSettingsStored;
  initialPages: SeoPagesStored;
  initialCrawl: CrawlFilesStored;
}) {
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [pages, setPages] = useState(initialPages);
  const [crawl, setCrawl] = useState(initialCrawl);
  const [activePage, setActivePage] = useState<(typeof SEO_PAGE_KEYS)[number]>("home");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updatePage<K extends keyof PageSeoStored>(key: K, value: PageSeoStored[K]) {
    setPages((prev) => ({
      ...prev,
      [activePage]: { ...prev[activePage], [key]: value },
    }));
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analytics,
          seo_pages: pages,
          crawl_files: crawl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }
      if (data.analytics) setAnalytics(data.analytics);
      if (data.seo_pages) setPages(data.seo_pages);
      if (data.crawl_files) setCrawl(data.crawl_files);
      setMessage("SEO, tracking and crawl files saved.");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  const page = pages[activePage];

  return (
    <form onSubmit={onSave} className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-base font-semibold text-gray-900">Analytics & ads</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["ga4Id", "GA4 measurement ID"],
              ["gtmId", "Google Tag Manager ID"],
              ["googleAdsId", "Google Ads ID"],
              ["googleAdsConversionSendTo", "Google Ads conversion send_to"],
              ["metaPixelId", "Meta Pixel ID"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
                {label}
              </span>
              <input
                className={fieldClass}
                value={analytics[key]}
                onChange={(e) => setAnalytics((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-base font-semibold text-gray-900">Page SEO</h2>
        <p className="text-sm text-gray-500">
          Leave a field empty to keep the built-in title, description or image.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SEO_PAGE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className={`admin-chip ${activePage === key ? "admin-chip-active" : ""}`}
              onClick={() => setActivePage(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["titleSv", "Meta title (SV)"],
              ["titleEn", "Meta title (EN)"],
              ["h1Sv", "H1 (SV)"],
              ["h1En", "H1 (EN)"],
              ["keywordsSv", "Meta keywords (SV)"],
              ["keywordsEn", "Meta keywords (EN)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
                {label}
              </span>
              <input
                className={fieldClass}
                value={page[key]}
                onChange={(e) => updatePage(key, e.target.value)}
              />
            </label>
          ))}
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
              Meta description (SV)
            </span>
            <textarea
              className={`${fieldClass} min-h-20`}
              value={page.descriptionSv}
              onChange={(e) => updatePage("descriptionSv", e.target.value)}
            />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
              Meta description (EN)
            </span>
            <textarea
              className={`${fieldClass} min-h-20`}
              value={page.descriptionEn}
              onChange={(e) => updatePage("descriptionEn", e.target.value)}
            />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
              OG image
            </span>
            <input
              className={fieldClass}
              value={page.ogImage}
              onChange={(e) => updatePage("ogImage", e.target.value)}
              placeholder="/images/hero.png"
            />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-base font-semibold text-gray-900">llms.txt & robots.txt</h2>
        <p className="text-sm text-gray-500">
          Leave empty to keep the generated files. Saved text replaces the public file immediately.
        </p>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            llms.txt override
          </span>
          <textarea
            className={`${fieldClass} min-h-40 font-mono text-xs`}
            value={crawl.llmsTxt}
            onChange={(e) => setCrawl((prev) => ({ ...prev, llmsTxt: e.target.value }))}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 uppercase">
            robots.txt override
          </span>
          <textarea
            className={`${fieldClass} min-h-40 font-mono text-xs`}
            value={crawl.robotsTxt}
            onChange={(e) => setCrawl((prev) => ({ ...prev, robotsTxt: e.target.value }))}
          />
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
          {saving ? "Saving…" : "Save SEO & tracking"}
        </button>
        {message ? <span className="text-sm text-green-700">{message}</span> : null}
        {error ? <span className="text-sm text-red-600">{error}</span> : null}
      </div>
    </form>
  );
}
