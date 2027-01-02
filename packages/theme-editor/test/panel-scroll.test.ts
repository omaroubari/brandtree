import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  chromium,
  type Browser,
  type BrowserContextOptions,
} from "playwright-core";
import { afterAll, beforeAll, expect, it } from "vitest";

let browser: Browser;
const dist = mkdtempSync(join(tmpdir(), "brandtree-editor-"));

beforeAll(async () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  browser = await chromium.launch({
    channel: "chrome",
    ignoreDefaultArgs: ["--hide-scrollbars"],
  });
  // Test the actual island and CSS without starting a dev server or replacing dist.
  execFileSync(
    process.execPath,
    ["node_modules/astro/bin/astro.mjs", "build", "--outDir", dist],
    {
      cwd: root,
      env: {
        ...process.env,
        NODE_ENV: "production",
        BRANDTREE_PROJECT: join(root, "../../apps/web"),
      },
    },
  );
}, 60_000);

afterAll(async () => {
  await browser?.close();
  rmSync(dist, { recursive: true, force: true });
});

async function editorPage(options?: BrowserContextOptions) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(5000);
  await page.route("**/*", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/")
      return route.fulfill({ path: join(dist, "index.html") });
    if (pathname.startsWith("/_astro/"))
      return route.fulfill({ path: join(dist, pathname) });
    return route.abort();
  });

  return page;
}

it("keeps Theme → Surfaces overflow inside the settings panel", async () => {
  const page = await editorPage();
  for (const viewport of [
    { width: 1240, height: 886 },
    { width: 375, height: 812 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("http://localhost/");
    await page.waitForSelector("astro-island:not([ssr])", {
      state: "attached",
    });
    const trigger = page.getByRole("button", {
      name: "Surfaces",
      exact: true,
    });
    const panel = page.getByRole("tabpanel", { name: "Brand" });
    const width = await panel.evaluate((el) => el.clientWidth);
    for (const expanded of [true, false]) {
      await trigger.click();
      expect(await trigger.getAttribute("aria-expanded")).toBe(
        String(expanded),
      );
      const overflow = await panel.evaluate(async (el) => {
        const root = document.documentElement;
        let max = 0;
        do {
          await new Promise(requestAnimationFrame);
          max = Math.max(
            max,
            root.scrollHeight - root.clientHeight,
            root.scrollWidth - root.clientWidth,
            el.scrollWidth - el.clientWidth,
          );
        } while (
          el
            .getAnimations({ subtree: true })
            .some((animation) => animation.playState === "running")
        );
        return max;
      });
      expect(overflow).toBe(0);
      expect(await panel.evaluate((el) => el.clientWidth)).toBe(width);
    }
  }
}, 15_000);

it("hydrates and responds to touch without newer browser APIs", async () => {
  const page = await editorPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Reflect.deleteProperty(URL, "parse");
    Reflect.deleteProperty(Map, "groupBy");
    Reflect.deleteProperty(Array.prototype, "with");
  });
  await page.goto("http://localhost/");
  await page.locator('[role="tab"][tabindex="0"]').waitFor();
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Colors").tap();
  await button("Surfaces").tap();
  await page
    .getByRole("combobox", { name: "Card background", exact: true })
    .waitFor();
  await button("Surfaces").tap();
  await button("Locale overrides").tap();
  await page.getByRole("switch", { name: "Show source" }).waitFor();
  await page.getByRole("tab", { name: "Fonts" }).tap();
  const font = page.getByRole("textbox", {
    name: "fonts[0].name",
    exact: true,
  });
  await font.fill("Edited on mobile");
  expect(await font.inputValue()).toBe("Edited on mobile");
  await button("dark").tap();
  expect(await page.locator("html").getAttribute("data-theme")).toBe("dark");
  expect(errors).toEqual([]);
}, 15_000);

it("edits logo colorways and sizes without nested disclosures", async () => {
  const page = await editorPage({
    viewport: { width: 320, height: 810 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await page.goto("http://localhost/");
  await page.locator('[role="tab"][tabindex="0"]').waitFor();
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Collapse all sections").tap();
  const logo = button("Logo");
  await logo.tap();
  const panel = page.getByRole("tabpanel", { name: "Brand" });
  const body = page.locator(
    `[id="${await logo.getAttribute("aria-controls")}"]`,
  );
  await body.getByRole("group", { name: "Logo colorways" }).waitFor();
  expect(await body.locator('[data-slot="collapsible"]').count()).toBe(0);
  for (const medium of ["digital", "print"]) {
    await body.getByLabel(`brand.logo.minSize.${medium}`).waitFor();
  }
  await button("Primary reversed").tap();
  const background = body.getByLabel("brand.logo.colorways[1].bg");
  await background.tap();
  await page.getByRole("option", { name: "orange-500", exact: true }).tap();
  await button("Primary").tap();
  expect(await body.getByLabel("brand.logo.colorways[0].bg").innerText()).toBe(
    "black",
  );
  await button("Primary reversed").tap();
  expect(await background.innerText()).toBe("orange-500");
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
}, 15_000);
