import assert from "node:assert/strict";
import { test } from "node:test";
import { getDictionary } from "../src/dictionaries";
import { mergeCheckoutSettings } from "../src/lib/checkoutSettings";
import { depositTexts, splitDeposit } from "../src/lib/deposit";
import { buildCustomerOrderEmail } from "../src/lib/orderEmail";
import { clampDescription } from "../src/lib/seo/metadata";
import type { StoredOrder } from "../src/lib/orderTypes";

test("the two halves always add up", () => {
  assert.deepEqual(splitDeposit(9250), { now: 4625, rest: 4625 });
  for (const total of [1, 9251, 21999]) {
    const { now, rest } = splitDeposit(total);
    assert.equal(now + rest, total);
    assert.ok(Math.abs(now - rest) <= 1);
  }
});

test("old invoice text saved in admin gives way, own text stays", () => {
  const old = "Faktura skickas via e-post efter orderbekräftelse (betalningsvillkor 14 dagar).";
  assert.equal(mergeCheckoutSettings({ invoiceNoteSv: old }).invoiceNoteSv, depositTexts("sv").invoiceNote);
  assert.equal(mergeCheckoutSettings({ invoiceNoteSv: "Egen text" }).invoiceNoteSv, "Egen text");
});

test("no public text still promises 14 days or nothing to pay now", () => {
  for (const locale of ["sv", "en"] as const) {
    const all = JSON.stringify(getDictionary(locale));
    assert.doesNotMatch(all, /14 dagar från fakturadatum|14 days from the invoice|Betalning sker med faktura|Payment is by invoice/);
    const legal = getDictionary(locale).legal.privacyIntro;
    assert.equal(clampDescription(legal), legal);
    const order = {
      orderNumber: "HH-1", locale, items: [], customer: {}, totalSek: 9251, vatSek: 1850,
      deliveryLabel: "x", deliveryPriceSek: null, deliveryPriceConfirmed: false,
    } as unknown as StoredOrder;
    const { text } = buildCustomerOrderEmail(order, "info@home-hub.se");
    assert.doesNotMatch(text, /inte betala något nu|not need to pay anything/);
    assert.ok(text.includes(depositTexts(locale).confirmation) && text.includes(depositTexts(locale).deliveryExtra));
    assert.match(text.replace(/\s/g, " "), /4 ?626[\s\S]*4 ?625/);
  }
});
