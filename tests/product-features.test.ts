import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPhoneDisplay } from "../src/lib/contactInfo";
import { matchesFeatures, modelFeatures, productBadges } from "../src/lib/productFeatures";
import { searchModels } from "../src/lib/productSearch";
import { firstVisitDate, visitTimes, whatsappProductHref } from "../src/lib/showroomVisit";

function model(category: string, description: string, extra: Record<string, unknown> = {}) {
  return {
    name: "Modell",
    label: "Dörr",
    subcategory: null,
    category,
    description,
    detailIntro: "",
    detailBullets: [],
    specs: [],
    hardware: "",
    material: "",
    finish: "",
    ...extra,
  } as unknown as Parameters<typeof modelFeatures>[0] & Parameters<typeof searchModels>[0][number];
}

const hilton = model("apartment", "Lägenhetsdörr i stål – inbrottsskydd RC3, brandklass EI30 och ljudisolering Rw 43 dB.");
const alfa = model("entrance", "Ytterdörr i galvaniserat stål med termisk brytning. Ud 0,89 W/(m²·K).");

test("badges state only what the product says", () => {
  assert.deepEqual(productBadges(hilton, "sv"), ["RC3 · EI30 · 43 dB"]);
  assert.deepEqual(productBadges(alfa, "sv"), ["Ud 0,89"]);
  assert.deepEqual(productBadges(alfa, "en"), ["Ud 0.89"]);
  assert.deepEqual(productBadges(model("hidden", "Dold dörr med aluminiumkantlist."), "sv"), ["Aluminiumkant"]);
  assert.deepEqual(productBadges(model("interior", "Målad dörr med aluminiumkantlist."), "sv"), []);
  assert.deepEqual(productBadges(model("interior", "Måttanpassad innerdörr."), "sv"), ["Måttbeställd"]);
});

test("an entrance door never gets RC3 or EI30, whatever its text says", () => {
  const door = model("entrance", "Stål med termisk brytning, RC3 och EI30.");
  assert.deepEqual(modelFeatures(door), ["termisk"]);
  assert.ok(!productBadges(door, "sv").join().includes("RC3"));
});

test("floor patterns widen, other features narrow", () => {
  const chevron = model("flooring", "Ek.", { name: "Chevron" });
  const fiskben = model("flooring", "Ek. Finns även som chevron.", { name: "Fiskben" });
  assert.deepEqual(modelFeatures(fiskben), ["fiskben"]);
  assert.ok(matchesFeatures(chevron, ["fiskben", "chevron"]) && matchesFeatures(fiskben, ["fiskben", "chevron"]));
  assert.ok(!matchesFeatures(hilton, ["rc3", "termisk"]));
});

test("search ranks names first and needs every word", () => {
  const list = [model("interior", "Passar till Alba."), model("interior", "Vit.", { name: "Alba" })];
  assert.equal(searchModels(list, "alba", 5)[0].name, "Alba");
  assert.equal(searchModels(list, "vit alba", 5).length, 1);
  assert.equal(searchModels(list, "a", 5).length, 0);
});

test("visits start on the opening day and follow the opening hours", () => {
  assert.equal(firstVisitDate(new Date("2026-12-24T10:00:00Z")), "2027-01-11");
  assert.equal(firstVisitDate(new Date("2027-02-01T10:00:00Z")), "2027-02-02");
  assert.deepEqual([visitTimes("2027-01-11")[0], visitTimes("2027-01-11").at(-1)], ["09:00", "17:30"]);
  assert.deepEqual([visitTimes("2027-01-16")[0], visitTimes("2027-01-16").at(-1)], ["10:00", "14:30"]);
  assert.deepEqual([visitTimes("2027-01-17"), visitTimes("")], [[], []]);
});

test("WhatsApp link and phone number", () => {
  assert.equal(
    whatsappProductHref("+46 73 743 09 27", "sv", "Alba", "https://home-hub.se/sv/catalog/alba"),
    "https://wa.me/46737430927?text=Hej!%20Jag%20%C3%A4r%20intresserad%20av%20Alba%3A%20https%3A%2F%2Fhome-hub.se%2Fsv%2Fcatalog%2Falba",
  );
  assert.equal(formatPhoneDisplay("+46737430927"), "+46 73 743 09 27");
});
