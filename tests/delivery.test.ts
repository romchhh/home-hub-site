import assert from "node:assert/strict";
import { test } from "node:test";
import { availabilityLabel, normalizeAvailability } from "../src/lib/availability";
import {
  defaultCheckoutSettings,
  deliveryForPostalCode,
  isStockholmPostalCode,
  publicDeliveryOptions,
} from "../src/lib/checkoutSettings";
import {
  HANDLING_DAYS_MAX,
  HANDLING_DAYS_MIN,
  leadTimeLabel,
  TRANSIT_DAYS_MAX,
  TRANSIT_DAYS_MIN,
} from "../src/lib/leadTime";

test("Stockholm postal codes", () => {
  for (const code of ["174 53", "11122", "SE-125 32", "199 99"]) assert.ok(isStockholmPostalCode(code), code);
  for (const code of ["211 22", "413 01", "17", "1745", "762 31", ""]) assert.ok(!isStockholmPostalCode(code), code);
});

test("pickup is free and the 750 kr delivery price holds in Stockholm only", () => {
  const [pickup, delivery] = publicDeliveryOptions(defaultCheckoutSettings, "sv");
  assert.equal(deliveryForPostalCode(pickup, "211 22").priceSek, 0);
  assert.equal(deliveryForPostalCode(delivery, "174 53").priceSek, 750);
  const malmo = deliveryForPostalCode(delivery, "211 22");
  assert.equal(malmo.priceSek, null);
  assert.equal(malmo.priceConfirmed, false);
});

test("products are made to order unless marked as in stock", () => {
  assert.equal(normalizeAvailability(""), "backorder");
  assert.equal(normalizeAvailability("in_stock"), "in_stock");
  assert.match(availabilityLabel("backorder", "sv"), /6–10 veckor/);
  assert.doesNotMatch(availabilityLabel("in_stock", "sv"), /veckor/);
});

test("the ready month is ten weeks ahead and Google gets the same span", () => {
  assert.match(leadTimeLabel("sv", new Date("2026-12-23T12:00:00Z")), /klar senast i mars 2027/);
  assert.equal(HANDLING_DAYS_MIN + TRANSIT_DAYS_MIN, 30);
  assert.equal(HANDLING_DAYS_MAX + TRANSIT_DAYS_MAX, 50);
});
