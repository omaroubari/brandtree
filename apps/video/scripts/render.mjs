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
const sampleFrame = (frame) =>
  Math.min(frame, composition.durationInFrames - 1);
// Render sequentially to bound browser memory on developer machines.
for (const [file, frame] of [
  ["01-handoff.png", sampleFrame(96)],
  ["02-versions.png", sampleFrame(426)],
  ["03-pdf.png", sampleFrame(622)],
  ["04-meet-brandtree.png", sampleFrame(724)],
  ["05-structure.png", sampleFrame(882)],
  ["06-semantic-markdown.png", sampleFrame(990)],
  ["07-write-pages.png", sampleFrame(1194)],
  ["08-logo-actions.png", sampleFrame(1424)],
  ["09-agents.png", sampleFrame(1528)],
  ["10-close.png", sampleFrame(1672)],
  ["11-camera-travel.png", sampleFrame(667)],
  ["12-camera-transition.png", sampleFrame(1459)],
  ["13-kinetic-type.png", sampleFrame(50)],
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
    outputLocation: resolve("out/brandtree-teaser.mp4"),
    onProgress: ({ progress }) => {
      const step = Math.floor(progress * 10);
      if (step !== last) {
        last = step;
        console.log(`Teaser ${step * 10}%`);
      }
    },
  });
  console.log("Rendered out/brandtree-teaser.mp4");
}
