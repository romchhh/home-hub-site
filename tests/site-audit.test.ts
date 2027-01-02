import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { attributionFromSearch, mergeAttribution } from "../src/lib/attribution";
import { boverketGrantLong, boverketGrantShort } from "../src/lib/boverketGrant";
import { parseCatalogQuery, catalogQueryToSearchParams } from "../src/lib/catalogQuery";
import { createDefaultCatalogFilters } from "../src/lib/catalogFilter";
import { parseOpeningHoursLines } from "../src/lib/openingHours";
import { buildProductMetaDescription } from "../src/lib/productMeta";
import { getStaticCatalogSeed } from "../src/data/models";
import {
  containsForbiddenPublicBrand,
  sanitizePublicCopy,
  sanitizePublicSpecsJson,
  stripUndocumented42dBClaim,
} from "../src/lib/publicCopy";
import { defaultHomepageContentStored } from "../src/lib/siteContent";
import { languageAlternates, schemaBrandName } from "../src/lib/site";

describe("public brand hygiene", () => {
  it("strips Straj and Danapris from public copy", () => {
    const sv = sanitizePublicCopy(
      "Straj Hardy Proof ytterdörr Alba — stålkonstruktion med termisk brytning, HPL-ytskikt och hög säkerhetsnivå.",
    );
    const intro = sanitizePublicCopy(
      "Art Decor Aurelia 01, målad. Måttanpassad innerdörr från Danapris Doors med koplanär karm och dolda beslag.",
    );
    assert.equal(containsForbiddenPublicBrand(sv), false);
    assert.equal(containsForbiddenPublicBrand(intro), false);
    assert.match(sv, /^Hardy Proof ytterdörr Alba/);
    assert.match(intro, /innerdörr med koplanär/);
  });

  it("keeps paragraphs and series names", () => {
    const plain = "Hardy Proof Alba.\n\nAndra stycket  här.";
    assert.equal(sanitizePublicCopy(plain), plain);
    assert.equal(sanitizePublicCopy("Straj Hardy Alba.\n\nAndra stycket."), "Hardy Alba.\n\nAndra stycket.");
  });
});

describe("undocumented 42 dB claims", () => {
  it("removes the claim and keeps the surrounding sentences", () => {
    assert.equal(
      stripUndocumented42dBClaim("Alum Wood, grundad med kantlist. Ljudisolering 42 dB."),
      "Alum Wood, grundad med kantlist.",
    );
    assert.equal(
      stripUndocumented42dBClaim(
        "Vlasni Dveri (Own Doors), grundad med svart profil. Ljudisolering 42 dB. Svart Hafele-beslag som standard.",
      ),
      "Vlasni Dveri (Own Doors), grundad med svart profil. Svart Hafele-beslag som standard.",
    );
    assert.equal(
      sanitizePublicCopy("Alum Wood, primed with edge trim. Sound insulation 42 dB."),
      "Alum Wood, primed with edge trim.",
    );
    assert.equal(stripUndocumented42dBClaim("upp till 41 dB"), "upp till 41 dB");
    assert.equal(stripUndocumented42dBClaim("Rw 43 dB"), "Rw 43 dB");
  });

  it("drops 42 dB spec rows and leaves other specs", () => {
    const cleaned = JSON.parse(
      sanitizePublicSpecsJson(
        JSON.stringify([
          { label_sv: "Karm", label_en: "Frame", value_sv: "Universal 45", value_en: "Universal 45" },
          { label_sv: "Ljudisolering", label_en: "Sound insulation", value_sv: "42 dB", value_en: "42 dB" },
          { label_sv: "Garanti", label_en: "Warranty", value_sv: "12 månader", value_en: "12 months" },
        ]),
      ),
    ) as { label_sv: string }[];
    assert.deepEqual(
      cleaned.map((row) => row.label_sv),
      ["Karm", "Garanti"],
    );
  });

  it("keeps the static catalogue free of 42 dB", () => {
    const seed = JSON.stringify(getStaticCatalogSeed());
    assert.equal(/42\s*dB/i.test(seed), false);
  });
});

describe("approved Swedish copy", () => {
  it("keeps the handles band text verbatim", () => {
    assert.equal(
      defaultHomepageContentStored.handlesTextSv,
      "Handtaget är det första du tar i när du kommer hem. I showroomet i Sundbyberg kan du känna på designhandtag från italienska Dnd och Olivari, portugisiska Tupai och nederländska Formani – och se hur de passar mot dörr och golv.",
    );
  });

  it("keeps the Boverket grant copy verbatim", () => {
    assert.equal(boverketGrantLong.heading, "Bidrag från Boverket – kan gälla din nya ytterdörr");
    assert.match(boverketGrantShort.body, /Home Hub betalar inte ut eller garanterar bidraget/);
    assert.match(boverketGrantLong.disclaimer, /Home Hub betalar inte ut bidraget/);
  });
});

describe("product meta and availability", () => {
  it("does not emit doubled dots or a lowercase price clause", () => {
    const description = buildProductMetaDescription({
      locale: "sv",
      description: "Målad innerdörr, slät både utvändigt och invändigt.",
      priceSek: 38000,
      fromLabel: "från",
    });
    assert.equal(description.includes(".."), false);
    assert.match(description, /\. Från /);
  });
});

describe("opening hours and schema brand", () => {
  it("parses footer hours into schema specs", () => {
    const specs = parseOpeningHoursLines([
      "Mån–fre: 09:00–18:00",
      "Lör: 10:00–15:00",
      "Sön: stängt",
    ]);
    assert.equal(specs[0]?.opens, "09:00");
    assert.equal(specs[0]?.closes, "18:00");
    assert.equal(specs[1]?.opens, "10:00");
    assert.equal(specs[1]?.closes, "15:00");
  });

  it("uses Home Hub and en-GB hreflang", () => {
    assert.equal(schemaBrandName, "Home Hub");
    const languages = languageAlternates("/catalog");
    assert.ok(languages["en-GB"]);
    assert.ok(languages["sv-SE"]);
  });
});

describe("catalog query and attribution", () => {
  it("round-trips catalog filters through the URL", () => {
    const bounds = { min: 0, max: 40000 };
    const parsed = parseCatalogQuery(
      new URLSearchParams("category=entrance&q=ek&sort=name&sub=villa"),
      bounds,
    );
    assert.equal(parsed.filters.category, "entrance");
    assert.equal(parsed.searchQuery, "ek");
    assert.equal(parsed.sort, "name");
    const params = catalogQueryToSearchParams(parsed, bounds);
    assert.equal(params.get("category"), "entrance");
    assert.equal(params.get("q"), "ek");
    assert.equal(createDefaultCatalogFilters(bounds).category, "all");
  });

  it("captures UTM and gclid from the landing URL", () => {
    const incoming = attributionFromSearch(
      "?utm_source=google&utm_medium=cpc&gclid=abc",
      "https://home-hub.se/sv?utm_source=google&utm_medium=cpc&gclid=abc",
    );
    const merged = mergeAttribution(null, incoming);
    assert.equal(merged.utm_source, "google");
    assert.equal(merged.gclid, "abc");
  });
});
