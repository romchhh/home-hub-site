import "server-only";

import fs from "fs";
import path from "path";
import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import {
  createOrderRecord,
  getOrderByNumber as getDbOrderByNumber,
  listOrders as listDbOrders,
  updateOrderStatus as updateDbOrderStatus,
} from "@/lib/admin/queries";
import type { OrderStatus, StoredOrder } from "@/lib/orderTypes";

const dataDir = path.join(process.cwd(), "data");
const filePath = path.join(dataDir, "orders.json");

function readFileOrders(): StoredOrder[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredOrder[]) : [];
  } catch {
    return [];
  }
}

function writeFileOrders(orders: StoredOrder[]) {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(orders, null, 2));
}

export function listStoredOrders(): StoredOrder[] {
  if (isAdminDbEnabled()) {
    try {
      return listDbOrders();
    } catch {
      return readFileOrders();
    }
  }
  return readFileOrders();
}

export function getStoredOrderByNumber(orderNumber: string): StoredOrder | undefined {
  if (isAdminDbEnabled()) {
    try {
      return getDbOrderByNumber(orderNumber);
    } catch {
      // fall through
    }
  }
  return readFileOrders().find((order) => order.orderNumber === orderNumber);
}

export function saveStoredOrder(
  order: Omit<StoredOrder, "id" | "createdAt" | "updatedAt">,
): StoredOrder {
  if (isAdminDbEnabled()) {
    try {
      return createOrderRecord(order);
    } catch (error) {
      console.error("[orders] sqlite save failed, using file fallback", error);
    }
  }

  const orders = readFileOrders();
  const now = new Date().toISOString().replace("T", " ").slice(0, 19);
  const stored: StoredOrder = {
    ...order,
    id: (orders[0]?.id ?? 0) + 1,
    createdAt: now,
    updatedAt: now,
  };
  writeFileOrders([stored, ...orders]);
  return stored;
}

export function updateStoredOrderStatus(
  id: number,
  status: OrderStatus,
): StoredOrder | undefined {
  if (isAdminDbEnabled()) {
    try {
      return updateDbOrderStatus(id, status);
    } catch {
      // fall through
    }
  }
  const orders = readFileOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index < 0) return undefined;
  const now = new Date().toISOString().replace("T", " ").slice(0, 19);
  orders[index] = { ...orders[index], status, updatedAt: now };
  writeFileOrders(orders);
  return orders[index];
}
