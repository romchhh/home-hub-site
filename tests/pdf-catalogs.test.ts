import assert from "node:assert/strict";
import { test } from "node:test";
import { formatFileSize, parsePdfCatalogs, pdfDownloadName } from "../src/lib/pdfCatalogs";

const ok = { id: "c1", titleSv: "Golv", file: "0123456789abcdef.pdf", size: 1, visible: true };

test("catalogue list is validated", () => {
  assert.equal(parsePdfCatalogs([ok])[0].group, "homehub");
  for (const bad of [
    [{ ...ok, file: "../../etc/passwd" }],
    [{ ...ok, file: "" }],
    [{ ...ok, titleSv: "" }],
    [{ ...ok, titleSv: "Danapris golv" }],
    [{ ...ok, cover: "javascript:alert(1)" }],
    [ok, ok],
    "x",
  ]) assert.throws(() => parsePdfCatalogs(bad), JSON.stringify(bad));
});

test("file name and size for visitors", () => {
  assert.equal(pdfDownloadName("Home Hub – Dörrar & golv"), "Home-Hub-Dorrar-golv.pdf");
  assert.equal(formatFileSize(3.25 * 1024 * 1024, "sv"), "3,3 MB");
  assert.equal(formatFileSize(48 * 1024 * 1024, "en"), "48 MB");
});
