import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function pageHistory() {
  const git = (...args) =>
    execFileSync("git", args, {
      encoding: "utf8",
      env: { ...process.env, TZ: "UTC" },
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  try {
    // Git reports every file as added at a shallow boundary.
    const shallow = git("rev-parse", "--is-shallow-repository") === "true";
    return git(
      "log",
      ...(shallow ? ["--min-parents=1"] : []),
      "--relative",
      "--name-only",
      "--format=@%cd",
      "--date=format-local:%Y-%m-%d",
      "--diff-filter=AM",
      "--",
      "pages",
      "docs",
      "blog",
    );
  } catch {
    console.warn("Page history unavailable. Omitting Git sitemap dates.");
    return "";
  }
}

export function datedSitemap(xml, history) {
  const dates = new Map();
  let date;
  for (const line of history.split("\n")) {
    if (/^@\d{4}-\d{2}-\d{2}$/.test(line)) {
      date = line.slice(1);
      continue;
    }
    if (!date || !/^(pages\/.+\.astro|(?:docs|blog)\/.+\.mdx?)$/.test(line))
      continue;
    const path =
      ("/" + line.replace(/^pages\//, ""))
        .replace(/\.(astro|mdx?)$/, "")
        .replace(/\/index$/, "") || "/";
    if (!dates.has(path)) dates.set(path, date);
  }

  // Only enrich Blume's undated entries. Keep its routes and existing dates.
  return xml.replace(/<loc>([^<]+)<\/loc>(?=\s*<\/url>)/g, (loc, url) => {
    const modified = dates.get(new URL(url).pathname);
    return modified ? `${loc}<lastmod>${modified}</lastmod>` : loc;
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const file = "dist/client/sitemap.xml";
  writeFileSync(file, datedSitemap(readFileSync(file, "utf8"), pageHistory()));
}
