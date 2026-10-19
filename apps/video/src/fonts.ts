import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import type { VideoBrand } from "./brand";
let loading: Promise<void> | undefined;
export function loadFonts(brand: VideoBrand) {
  if (loading) return loading;
  const handle = delayRender("Load local brand fonts");
  loading = Promise.all(
    brand.fonts.map(async (font) => {
      const face = new FontFace(
        font.family,
        `url("${staticFile(font.path)}")`,
        { weight: font.weight },
      );
      document.fonts.add(await face.load());
    }),
  )
    .then(() => continueRender(handle))
    .catch(cancelRender);
  return loading;
}
