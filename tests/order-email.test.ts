import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCustomerOrderEmail, buildShopOrderEmail } from "../src/lib/orderEmail";
import type { StoredOrder } from "../src/lib/orderTypes";

const order: StoredOrder = {
  id: 1, orderNumber: "HH-1", status: "new", locale: "sv",
  customer: {
    name: "Anna <b>", email: "anna@example.com", phone: "070", street: "Gatan 1",
    postalCode: "123 45", city: "Solna", companyName: "", orgNr: "", note: "SPAM http://x",
  },
  paymentMethod: "invoice", deliveryMethod: "delivery", deliveryLabel: "Hemleverans",
  deliveryPriceSek: null, deliveryPriceConfirmed: false,
  subtotalSek: 17000, vatSek: 3400, totalSek: 17000,
  items: [{ slug: "a", name: "Aurelia 01", image: "", quantity: 2, unitPriceSek: 8500, lineTotalSek: 17000 }],
  createdAt: "", updatedAt: "",
};

test("shop email has the full order and escapes customer input", () => {
  const mail = buildShopOrderEmail(order, "https://home-hub.se/admin/orders");
  assert.match(mail.text, /2 × Aurelia 01/);
  assert.match(mail.text, /070/);
  assert.match(mail.text, /SPAM/);
  assert.match(mail.html, /Anna &lt;b&gt;/);
});

test("customer email never relays free text from the form", () => {
  for (const locale of ["sv", "en"]) {
    const mail = buildCustomerOrderEmail({ ...order, locale }, "info@home-hub.se");
    assert.match(mail.text, /HH-1/);
    assert.doesNotMatch(mail.text, /SPAM|Anna/);
  }
});
