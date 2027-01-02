import assert from "node:assert/strict";
import test from "node:test";

const origin = "http://127.0.0.1:8787";
const query = "?source=bookmark&lang=ar%2Fen";

async function get(path) {
  const response = await fetch(origin + path, { redirect: "manual" });
  await response.body?.cancel();
  return response;
}

for (const path of [
  "/brand-identity",
  "/quickstart",
  "/components/logo",
  "/logos",
  "/brand-assets",
  "/themes",
  "/authoring",
  "/brand-configuration",
  "/media",
  "/configuration",
  "/assets",
  "/localization",
  "/components/glyphs",
  "/publishing",
]) {
  test(`${path} reaches the docs in one permanent redirect`, async () => {
    const response = await get(path + query);
    assert.equal(response.status, 301);
    const destination = "/docs" + path + query;
    assert.equal(
      new URL(response.headers.get("location"), origin).href,
      origin + destination,
    );
    assert.equal((await get(destination)).status, 200);
  });
}

test("unrelated routes and asset paths stay unchanged", async () => {
  assert.equal((await get("/handoff")).status, 200);
  assert.equal((await get("/favicon.svg")).status, 200);
  assert.equal((await get("/assets/missing.svg")).status, 404);
  assert.equal((await get("/components/missing")).status, 404);
});
