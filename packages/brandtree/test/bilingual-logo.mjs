// Run against the sample site after pnpm dev (requires Chrome).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:4321";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [320, 1440]) {
    for (const colorScheme of ["light", "dark"]) {
      const page = await browser.newPage({
        viewport: { width, height: 800 },
        colorScheme,
      });
      page.setDefaultTimeout(5000);
      await page.goto(origin + "/en/logo/usage-rules/");
      for (const [lang, next] of [["en", "ar"], ["ar", "en"], ["en"]]) {
        const arabic = lang === "ar";
        await page.waitForURL(new RegExp("/" + lang + "/logo/usage-rules/?$"));
        const html = page.locator("html");
        assert.equal(await html.getAttribute("lang"), lang);
        assert.equal(await html.getAttribute("dir"), arabic ? "rtl" : "ltr");
        assert.ok(
          await page
            .getByRole("heading", {
              name: arabic ? "منطقة الأمان" : "Clear space",
              exact: true,
            })
            .count(),
        );
        const link = page.locator("a[download]");
        assert.equal(await link.count(), 1, "Expected a logotype download");
        assert.ok(
          (await link.innerText()).includes(
            arabic ? "الشعار الكتابي" : "Logotype",
          ),
        );
        const logo = page
          .locator('[data-slot="logo-clearspace-artwork"] img:visible')
          .first();
        await logo.evaluate((img) => img.decode());
        await page.evaluate(() => document.fonts.ready);
        assert.ok(await html.evaluate((el) => el.scrollWidth <= innerWidth));
        for (const element of [logo, link]) {
          const box = await element.boundingBox();
          assert.ok(
            box && box.width > 0 && box.x >= 0 && box.x + box.width <= width,
          );
        }
        const [download] = await Promise.all([
          page.waitForEvent("download"),
          link.click(),
        ]);
        const svg = await readFile(await download.path(), "utf8");
        assert.match(svg, /<svg\b/);
        const source = page
          .locator('[data-slot="logo-clearspace-artwork"] img[data-on="light"]')
          .first();
        assert.equal(
          svg,
          await (
            await page.request.get(await source.evaluate((img) => img.src))
          ).text(),
        );
        if (!next) break;
        if (width === 320)
          await page.locator('[data-slot="sidebar-trigger"]').click();
        await page
          .locator('[data-slot="sidebar-locale-link"][lang="' + next + '"]')
          .click();
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
}
