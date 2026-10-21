import { useLayoutEffect } from "react";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import type { VideoBrand, VideoFont } from "./types";

const loaded = new Map<string, Promise<void>>();
/** Load fonts from actual composition props, including standalone reference frames. */
export function useBrandFonts(brands: readonly VideoBrand[]) {
  const fontSources = JSON.stringify(brands.flatMap((brand) => brand.fonts));
  useLayoutEffect(() => {
    const fonts: VideoFont[] = JSON.parse(fontSources);
    for (const font of fonts) {
      const key = JSON.stringify(font);
      if (!loaded.has(key)) {
        // loadFont owns Remotion's render delay and registers fonts with Studio.
        loaded.set(
          key,
          loadFont({
            family: font.family,
            url: staticFile(font.path),
            weight: font.weight,
            style: font.style,
          }),
        );
      }
    }
  }, [fontSources]);
}
