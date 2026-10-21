import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import type { VideoBrand } from "./brand/types";
const loading = new Map<string, Promise<void>>();
export function loadFonts(brand: VideoBrand) {
  const key = JSON.stringify(brand.fonts);
  const existing = loading.get(key);
  if (existing) return existing;
  const handle = delayRender("Load local brand fonts");
  const promise = Promise.all(
    brand.fonts.map(async (font) => {
      const face = new FontFace(
        font.family,
        `url("${staticFile(font.path)}")`,
        { weight: font.weight, style: font.style },
      );
      document.fonts.add(await face.load());
    }),
  )
    .then(() => continueRender(handle))
    .catch(cancelRender);
  loading.set(key, promise);
  return promise;
}
