import assert from "node:assert/strict";
import { test } from "node:test";
import { buildProductMetaDescription, localizedProductName } from "../src/lib/productMeta";
import { containsForbiddenPublicBrand } from "../src/lib/publicCopy";
import { parseRedirectRules, resolveRedirect } from "../src/lib/redirects";
import { clampDescription } from "../src/lib/seo/metadata";

const long =
  "Ytterdörr Alfa Plus (285) i galvaniserat stål med termisk brytning – PVC Vinorit-belagd plåt utvändigt och fuktbeständig MDF invändigt. Ud 0,89 W/(m²·K).";

test("product descriptions keep the whole price and end cleanly", () => {
  for (const description of [long, long.replace(". Ud", " med lister och"), "Kort text.", `${"ord ".repeat(80)}och`]) {
    for (const priceSek of [990, 28900, 128900]) {
      const text = buildProductMetaDescription({ locale: "sv", description, priceSek, fromLabel: "från" });
      assert.ok(text.length <= 160, `${text.length}: ${text}`);
      assert.match(text, /\. Från [\d\s]+ kr inkl\. moms\.$/);
      assert.equal(clampDescription(text), text.replace(/\s+/g, " "));
      assert.doesNotMatch(text, /(och|med|–|,)\. Från/);
    }
  }
});

test("a long description written in admin is never cut inside a price", () => {
  const text = clampDescription(`${"Dörr med lång text ".repeat(7)}och mer. Från 28 900 kr inkl. moms och mycket annat.`);
  assert.doesNotMatch(text, /Från|\d/);
});

test("English product names carry no Swedish finish words", () => {
  assert.equal(localizedProductName("Alum Wood – målad", "en"), "Alum Wood – painted");
  assert.equal(localizedProductName("Alum Premium – lackerat glas", "en"), "Alum Premium – lacquered glass");
  assert.equal(localizedProductName("Alum Wood – målad", "sv"), "Alum Wood – målad");
});

test("forbidden supplier names", () => {
  assert.ok(containsForbiddenPublicBrand("Golv från Shen"));
  assert.ok(!containsForbiddenPublicBrand("Hardy Proof, Shenandoah"));
});

test("redirect rules", () => {
  const rules = parseRedirectRules([
    { from: "https://home-hub.se/sv/gammal/", to: "/sv/catalog" },
    { from: "/sv/av", to: "/sv", active: false },
  ]);
  const query = new URLSearchParams("gclid=abc&utm_source=x");
  assert.equal(resolveRedirect(rules, "/sv/gammal", query), "https://home-hub.se/sv/catalog?gclid=abc&utm_source=x");
  assert.equal(resolveRedirect(rules, "/sv/av", query), null);
  for (const bad of [
    [{ from: "/admin/login", to: "/sv" }],
    [{ from: "/sv/a", to: "javascript:alert(1)" }],
    [{ from: "/sv/a", to: "//evil.example" }],
    [{ from: "/sv/a", to: "/sv/a" }],
    [{ from: "/sv/a", to: "/sv/b" }, { from: "/sv/b", to: "/sv/a" }],
    [{ from: "/sv/a", to: "/sv" }, { from: "/sv/a", to: "/en" }],
    [{ from: "/", to: "/sv" }],
  ]) assert.throws(() => parseRedirectRules(bad), JSON.stringify(bad));
});
