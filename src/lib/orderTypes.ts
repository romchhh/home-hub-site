export const ORDER_STATUSES = [
  "new",
  "confirmed",
  "invoiced",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderItem = {
  slug: string;
  name: string;
  image: string;
  quantity: number;
  unitPriceSek: number;
  lineTotalSek: number;
};

export type OrderCustomer = {
  name: string;
  email: string;
  phone: string;
  street: string;
  postalCode: string;
  city: string;
  companyName: string;
  orgNr: string;
  note: string;
};

export type StoredOrder = {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  locale: string;
  customer: OrderCustomer;
  paymentMethod: "invoice";
  deliveryMethod: "pickup" | "delivery";
  deliveryLabel: string;
  deliveryPriceSek: number | null;
  deliveryPriceConfirmed: boolean;
  subtotalSek: number;
  vatSek: number;
  totalSek: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}
