import assert from "node:assert/strict";
import { test } from "node:test";
import { LANDING_PAGES, landingByPath } from "../src/lib/landingPages";
import { switchLocaleHref } from "../src/lib/routes";
import { clampDescription } from "../src/lib/seo/metadata";

test("landing texts follow the content rules", () => {
  for (const page of LANDING_PAGES) {
    for (const locale of ["sv", "en"] as const) {
      const text = JSON.stringify(page.copy[locale]);
      assert.doesNotMatch(text, /straj|danapris|\bshen\b|februari 2027|ukrain|rysk|russian/i, page.key);
      assert.equal(clampDescription(page.copy[locale].metaDescription), page.copy[locale].metaDescription);
      if (page.key === "entrance") assert.doesNotMatch(text, /RC ?3|EI ?30/i);
      if (page.key === "apartment") assert.doesNotMatch(text, /Ud\b/);
    }
  }
  const all = LANDING_PAGES.flatMap((p) => [p.copy.sv, p.copy.en]);
  for (const field of ["metaTitle", "metaDescription", "lead"] as const) {
    assert.equal(new Set(all.map((c) => c[field])).size, all.length, field);
  }
});

test("language switch keeps the landing page", () => {
  assert.equal(switchLocaleHref("/sv/dolda-dorrar", "en"), "/en/concealed-doors");
  assert.equal(switchLocaleHref("/en/apartment-doors", "sv"), "/sv/lagenhetsdorrar");
  assert.equal(landingByPath("/finns-inte"), undefined);
});
