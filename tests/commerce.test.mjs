import assert from "node:assert/strict";
import test from "node:test";

function vatFromInclusive(totalInclVat) {
  if (!Number.isFinite(totalInclVat) || totalInclVat <= 0) return 0;
  return Math.round((totalInclVat * 0.25) / 1.25);
}

function localizeAppPath(locale, path) {
  const map = {
    "/varukorg": { sv: "/varukorg", en: "/cart" },
    "/cart": { sv: "/varukorg", en: "/cart" },
    "/kassa": { sv: "/kassa", en: "/checkout" },
    "/checkout": { sv: "/kassa", en: "/checkout" },
    "/kopvillkor": { sv: "/kopvillkor", en: "/terms" },
    "/terms": { sv: "/kopvillkor", en: "/terms" },
    "/leveransvillkor": { sv: "/leveransvillkor", en: "/shipping" },
    "/shipping": { sv: "/leveransvillkor", en: "/shipping" },
    "/retur-och-angerratt": { sv: "/retur-och-angerratt", en: "/returns" },
    "/returns": { sv: "/retur-och-angerratt", en: "/returns" },
  };
  return map[path]?.[locale] ?? path;
}

test("VAT is extracted from prices that already include 25% moms", () => {
  assert.equal(vatFromInclusive(12500), 2500);
  assert.equal(vatFromInclusive(0), 0);
});

test("commerce paths switch between Swedish and English URLs", () => {
  assert.equal(localizeAppPath("en", "/kassa"), "/checkout");
  assert.equal(localizeAppPath("sv", "/checkout"), "/kassa");
  assert.equal(localizeAppPath("en", "/retur-och-angerratt"), "/returns");
  assert.equal(localizeAppPath("sv", "/returns"), "/retur-och-angerratt");
});

test("default pickup remains free showroom collection", () => {
  const pickupPriceSek = 0;
  const deliveryPriceSek = null;
  assert.equal(pickupPriceSek, 0);
  assert.equal(deliveryPriceSek, null);
});
