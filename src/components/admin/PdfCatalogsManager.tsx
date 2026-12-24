"use client";

import Image from "next/image";
import { useState } from "react";
import { uploadImages } from "@/lib/admin/uploadImages";
import { mediaUrl } from "@/lib/mediaUrl";
import { formatFileSize, type PdfCatalog } from "@/lib/pdfCatalogs";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#3c2412] focus:ring-3 focus:ring-[#3c2412]/12";
const smallButton =
  "rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40";

const TEXT_FIELDS = [
  ["titleSv", "Title (SV)"],
  ["titleEn", "Title (EN)"],
  ["descriptionSv", "Description (SV)"],
  ["descriptionEn", "Description (EN)"],
] as const;

export default function PdfCatalogsManager({ initial }: { initial: PdfCatalog[] }) {
  const [catalogs, setCatalogs] = useState(initial);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function update(id: string, patch: Partial<PdfCatalog>) {
    setCatalogs((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    setMessage("");
  }

  function move(index: number, by: number) {
    setCatalogs((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(index + by, 0, item);
      return next;
    });
  }

  async function run(label: string, task: () => Promise<void>) {
    setBusy(label);
    setError("");
    setMessage("");
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy("");
    }
  }

  const uploadPdf = (id: string, file: File) =>
    run("Uploading the PDF…", async () => {
      const res = await fetch("/api/admin/uploads/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body: file,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error || (res.status === 413 ? "The server does not accept a file this large" : "Upload failed"),
        );
      }
      update(id, { file: data.file, size: data.size });
      setMessage("PDF uploaded. Press Save to use it.");
    });

  const uploadCover = (id: string, file: File) =>
    run("Uploading the cover…", async () => {
      const [image] = await uploadImages([file]);
      update(id, { cover: image.filename });
      setMessage("Cover uploaded. Press Save to use it.");
    });

  const save = () =>
    run("Saving…", async () => {
      const res = await fetch("/api/admin/catalogs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ catalogs }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setCatalogs(data.catalogs);
      setMessage("Catalogues saved.");
    });

  return (
    <div className="space-y-5">
      <p className="text-sm text-gray-500">
        Shown on /sv/kataloger and /en/kataloger. The menu link appears when at least one catalogue is visible.
      </p>

      {catalogs.map((item, index) => (
        <section key={item.id} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="mr-auto text-sm text-gray-900">{item.titleSv || "New catalogue"}</strong>
            <button type="button" className={smallButton} disabled={index === 0} onClick={() => move(index, -1)}>
              Move up
            </button>
            <button
              type="button"
              className={smallButton}
              disabled={index === catalogs.length - 1}
              onClick={() => move(index, 1)}
            >
              Move down
            </button>
            <button
              type="button"
              className={`${smallButton} text-red-700`}
              onClick={() => setCatalogs((prev) => prev.filter((entry) => entry.id !== item.id))}
            >
              Remove
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {TEXT_FIELDS.map(([key, label]) => (
              <label key={key} className="block text-xs font-medium text-gray-500">
                {label}
                <input
                  className={`${fieldClass} mt-1.5`}
                  value={item[key]}
                  onChange={(e) => update(item.id, { [key]: e.target.value })}
                />
              </label>
            ))}
            <label className="block text-xs font-medium text-gray-500">
              Category
              <select
                className={`${fieldClass} mt-1.5`}
                value={item.group}
                onChange={(e) => update(item.id, { group: e.target.value as PdfCatalog["group"] })}
              >
                <option value="homehub">Home Hub</option>
                <option value="handles">Handles</option>
              </select>
            </label>
            <label className="flex items-center gap-2 self-end pb-3 text-sm text-gray-800">
              <input
                type="checkbox"
                className="size-4 accent-[#3c2412]"
                checked={item.visible}
                onChange={(e) => update(item.id, { visible: e.target.checked })}
              />
              Visible on the site
            </label>
            <label className="block text-xs font-medium text-gray-500">
              PDF {item.file ? `(uploaded, ${formatFileSize(item.size, "en")})` : "(none yet)"}
              <input
                type="file"
                accept="application/pdf,.pdf"
                disabled={Boolean(busy)}
                className="mt-1.5 block w-full text-sm"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void uploadPdf(item.id, file);
                }}
              />
            </label>
            <label className="block text-xs font-medium text-gray-500">
              Cover image
              <input
                type="file"
                accept="image/*"
                disabled={Boolean(busy)}
                className="mt-1.5 block w-full text-sm"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void uploadCover(item.id, file);
                }}
              />
            </label>
          </div>
          {item.cover ? (
            <Image
              src={mediaUrl(item.cover)}
              alt=""
              width={90}
              height={120}
              className="h-30 w-auto rounded-lg border border-gray-200 object-contain"
            />
          ) : null}
        </section>
      ))}

      {busy ? <p role="status" className="text-sm text-gray-700">{busy}</p> : null}
      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      {message ? <p role="status" className="text-sm text-green-700">{message}</p> : null}

      <div className="flex gap-3">
        <button
          type="button"
          className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
          onClick={() =>
            setCatalogs((prev) => [
              ...prev,
              {
                id: `c${Date.now().toString(36)}`,
                group: "homehub",
                titleSv: "",
                titleEn: "",
                descriptionSv: "",
                descriptionEn: "",
                cover: "",
                file: "",
                size: 0,
                visible: false,
              },
            ])
          }
        >
          Add catalogue
        </button>
        <button
          type="button"
          disabled={Boolean(busy)}
          className="rounded-xl bg-[#3c2412] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          onClick={() => void save()}
        >
          Save
        </button>
      </div>
    </div>
  );
}
