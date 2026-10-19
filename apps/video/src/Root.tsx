import { Composition } from "remotion";
import { videoBrand } from "./brand";
import { loadFonts } from "./fonts";
import { Opener } from "./Opener";
import { DefineFrame, DetailFrame } from "./StyleFrames";

void loadFonts(videoBrand);
export function Root() {
  return (
    <>
      <Composition
        id="BrandtreeOpener"
        component={Opener}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={150}
        defaultProps={{ brand: videoBrand }}
      />
      <Composition
        id="DefineStyleFrame"
        component={DefineFrame}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={{ brand: videoBrand }}
      />
      <Composition
        id="DetailsStyleFrame"
        component={DetailFrame}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={{ brand: videoBrand }}
      />
    </>
  );
}
