import { bundle } from "@remotion/bundler";
import {
  selectComposition,
  renderStill,
  renderMedia,
} from "@remotion/renderer";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
await mkdir("out", { recursive: true });
const serveUrl = await bundle({
  entryPoint: resolve("src/index.ts"),
  publicDir: resolve("public"),
});
const composition = await selectComposition({ serveUrl, id: "Teaser" });
// Sample the launch edit, including the confirmation and wordmark hold.
for (const [file, frame] of [
  ["01-handoff.png", 35],
  ["02-versions.png", 249],
  ["03-meet-brandtree.png", 344],
  ["04-components.png", 430],
  ["05-write-pages.png", 583],
  ["06-logo-actions.png", 760],
  ["07-downloaded.png", 807],
  ["08-agents.png", 908],
  ["09-semantic-markdown.png", 991],
  ["10-close.png", 1200],
  ["11-pdf-assembly.png", 95],
  ["12-drive-search.png", 170],
  ["13-logo-zoom.png", 715],
]) {
  await renderStill({
    serveUrl,
    composition,
    frame,
    output: resolve("out", file),
    imageFormat: "png",
  });
  console.log(`Rendered ${file}`);
}
if (!process.argv.includes("--stills")) {
  let last = -1;
  await renderMedia({
    serveUrl,
    composition,
    codec: "h264",
    crf: 16,
    pixelFormat: "yuv420p",
    outputLocation: resolve("out/brandtree-launch.mp4"),
    onProgress: ({ progress }) => {
      const step = Math.floor(progress * 10);
      if (step !== last) {
        last = step;
        console.log(`Teaser ${step * 10}%`);
      }
    },
  });
  console.log("Rendered out/brandtree-launch.mp4");
}
