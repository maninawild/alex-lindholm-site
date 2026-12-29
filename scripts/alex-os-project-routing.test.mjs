import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

async function importIsolated(relativePath) {
  const text = readFileSync(new URL(relativePath, import.meta.url), "utf8");
  const js = stripTypeScriptTypes(text);
  return import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
}
const { projectFor } = await importIsolated("../lib/alex-os/triage.ts");
const { alexOsProjects } = await importIsolated("../lib/alex-os/types.ts");
const setup = readFileSync(new URL("../scripts/alex-os-setup-telegram.mjs", import.meta.url), "utf8");

const examples = [
  ["Lindhome project", "bulgaria"],
  ["Bulgaria prefabricated house", "bulgaria"],
  ["Learn about BESS options", "bess-energy"],
  ["Battery energy storage", "bess-energy"],
  ["Thuisbatterij offerte", "bess-energy"],
  ["Bear Grid Solutions partnership", "bear-grid"],
  ["BearGrid request", "bear-grid"],
  ["Crash Test audit", "crash-test"],
  ["InspireXchange", "inspirexchange"],
  ["Relocation support", "relocating-expert"],
  ["Career inquiry", "career"],
  ["Consultation", "personal-consulting"],
  ["I am obsessed with a book", "other"],
];
for (const [body, project] of examples) {
  test("Routes " + body, () => {
    assert.equal(projectFor(body), project);
    assert.ok(alexOsProjects.includes(project));
  });
}
test("Each accepted project has a forum topic definition", () => {
  for (const project of alexOsProjects) assert.ok(setup.includes('["' + project + '",'));
});
