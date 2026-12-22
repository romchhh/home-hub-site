import assert from "node:assert/strict";
import { test } from "node:test";
import { isTrackingCookie } from "../src/lib/cookieConsent";
import { contactMethodFromHref } from "../src/lib/metaPixel";

test("recognises phone and WhatsApp links only", () => {
  assert.equal(contactMethodFromHref("tel:+46737430927"), "phone");
  assert.equal(contactMethodFromHref("https://wa.me/46737430927?text=Hej"), "whatsapp");
  assert.equal(contactMethodFromHref("https://api.whatsapp.com/send?phone=46"), "whatsapp");
  assert.equal(contactMethodFromHref("mailto:info@home-hub.se"), null);
  assert.equal(contactMethodFromHref("https://example.com/?u=wa.me/1"), null);
});

test("only tracking cookies are removed when consent is withdrawn", () => {
  assert.ok(["_ga", "_ga_BRDQP3CR67", "_gcl_au", "_fbp"].every(isTrackingCookie));
  assert.ok(!isTrackingCookie("admin_auth"));
});
