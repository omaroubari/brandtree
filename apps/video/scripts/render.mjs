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
// Render sequentially to bound browser memory on developer machines.
for (const [id, file, frame] of [
  ["BrandtreeOpener", "01-living-system.png", 115],
  ["DefineStyleFrame", "02-define-publish.png", 0],
  ["DetailsStyleFrame", "03-details.png", 0],
]) {
  const composition = await selectComposition({ serveUrl, id });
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
  const composition = await selectComposition({
    serveUrl,
    id: "BrandtreeOpener",
  });
  let last = -1;
  await renderMedia({
    serveUrl,
    composition,
    codec: "h264",
    crf: 16,
    pixelFormat: "yuv420p",
    outputLocation: resolve("out/brandtree-opener.mp4"),
    onProgress: ({ progress }) => {
      const step = Math.floor(progress * 10);
      if (step !== last) {
        last = step;
        console.log(`Opener ${step * 10}%`);
      }
    },
  });
  console.log("Rendered out/brandtree-opener.mp4");
}
