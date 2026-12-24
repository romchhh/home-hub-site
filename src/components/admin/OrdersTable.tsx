"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUSES, type StoredOrder } from "@/lib/orderTypes";

export default function OrdersTable({ initial }: { initial: StoredOrder[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const savingRef = useRef(false);
  const [openId, setOpenId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter !== "all" && row.status !== filter) return false;
      if (!term) return true;
      return (
        row.orderNumber.toLowerCase().includes(term) ||
        row.customer.name.toLowerCase().includes(term) ||
        row.customer.email.toLowerCase().includes(term) ||
        row.customer.phone.toLowerCase().includes(term)
      );
    });
  }, [rows, filter, q]);

  async function setStatus(id: number, status: string) {
    // The ref blocks a second event that arrives before React has re-rendered.
    if (savingRef.current || rows.find((row) => row.id === id)?.status === status) return;
    savingRef.current = true;
    setSavingId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setError("Failed to update status");
      return;
    } finally {
      savingRef.current = false;
      setSavingId(null);
    }
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status: status as StoredOrder["status"] } : row)),
    );
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search order number, name, email or phone…"
          className="w-full max-w-md rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm"
        />
        <button
          type="button"
          className="admin-btn admin-btn-secondary"
          onClick={async () => {
            const res = await fetch("/api/admin/orders/export");
            if (!res.ok) {
              setError("Failed to export orders");
              return;
            }
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "orders.csv";
            link.click();
            URL.revokeObjectURL(url);
          }}
        >
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {["all", ...ORDER_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`admin-chip ${filter === status ? "admin-chip-active" : ""}`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs tracking-wide text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Order</th>
                <th className="px-4 py-3 text-left font-medium">Customer</th>
                <th className="px-4 py-3 text-left font-medium">Items</th>
                <th className="px-4 py-3 text-left font-medium">Delivery</th>
                <th className="px-4 py-3 text-left font-medium">Payment</th>
                <th className="px-4 py-3 text-left font-medium">Total</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b border-gray-100 align-top last:border-0">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      className="font-medium text-gray-900 hover:underline"
                      onClick={() => setOpenId(openId === row.id ? null : row.id)}
                    >
                      {row.orderNumber}
                    </button>
                    <div className="text-xs text-gray-500">
                      {new Date(row.createdAt + (row.createdAt.includes("T") ? "" : "Z")).toLocaleString("en-GB")}
                    </div>
                    {openId === row.id ? (
                      <div className="mt-2 max-w-sm text-xs text-gray-600">
                        <p>
                          {row.customer.street}, {row.customer.postalCode} {row.customer.city}
                        </p>
                        {row.customer.companyName ? (
                          <p>
                            {row.customer.companyName}
                            {row.customer.orgNr ? ` · ${row.customer.orgNr}` : ""}
                          </p>
                        ) : null}
                        {row.customer.note ? <p>Note: {row.customer.note}</p> : null}
                      </div>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{row.customer.name}</div>
                    <div className="text-xs text-gray-500">{row.customer.email}</div>
                    <div className="text-xs text-gray-500">{row.customer.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {row.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{row.deliveryLabel}</td>
                  <td className="px-4 py-3 text-gray-600">Faktura</td>
                  <td className="px-4 py-3 text-gray-900">
                    {row.totalSek.toLocaleString("sv-SE")} SEK
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={row.status}
                      disabled={savingId !== null}
                      aria-label={`Status of ${row.orderNumber}`}
                      onChange={(e) => setStatus(row.id, e.target.value)}
                      className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                    No orders match your search.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
