import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function mainText(route) {
  const file = new URL(`../dist/client/${route}/index.html`, import.meta.url);
  const html = readFileSync(file, "utf8");
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main, `Missing main content on /${route}`);
  return main
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

test("initial HTML distinguishes toolkit costs and matches both handoff rates", () => {
  const pricing = mainText("pricing");
  const handoff = mainText("handoff");
  assert.match(pricing, /Build it yourself \$0 USD/);
  assert.match(pricing, /hosting costs/);
  for (const name of ["Single handoff", "Studio pack"]) {
    const rate = handoff.match(new RegExp(`${name} (\\$[\\d,]+ USD)`));
    assert.ok(rate, `Missing ${name} rate on /handoff`);
    assert.ok(pricing.includes(rate[0]), `Expected ${rate[0]} on /pricing`);
  }
});
