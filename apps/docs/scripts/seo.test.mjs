import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { datedSitemap } from "./sitemap.mjs";

const output = (file) => readFileSync(`dist/client/${file}`, "utf8");

test("initial HTML has one production canonical per route", () => {
  for (const path of ["/", "/handoff", "/blog", "/docs/quickstart"]) {
    const html = output(`${path.slice(1)}/index.html`);
    const links = html.match(/<link\b[^>]*rel="canonical"[^>]*>/g) ?? [];
    assert.equal(links.length, 1, path);
    assert.ok(links[0].includes(`href="https://brandtree.dev${path}"`), path);
  }
});

test("only the edited page changes date on a later build", () => {
  const xml = output("sitemap.xml").replace(/<lastmod>.*?<\/lastmod>/g, "");
  const history = "@2026-12-01\npages/index.astro\ndocs/quickstart.mdx";
  const first = datedSitemap(xml, history);
  assert.ok(first.includes("/</loc><lastmod>2026-12-01</lastmod>"));
  assert.ok(
    first.includes("/docs/quickstart</loc><lastmod>2026-12-01</lastmod>"),
  );
  assert.equal(first.match(/<lastmod>/g).length, 2);
  assert.equal(datedSitemap(xml, history), first);
  assert.equal(datedSitemap(first, "@2026-12-20\npages/index.astro"), first);
  assert.equal(
    datedSitemap(xml, `@2026-12-15\ndocs/quickstart.mdx\n${history}`),
    first.replace(
      "quickstart</loc><lastmod>2026-12-01",
      "quickstart</loc><lastmod>2026-12-15",
    ),
  );
});
