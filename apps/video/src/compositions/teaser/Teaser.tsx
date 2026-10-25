import type { VideoProject } from "../../brand/types";
import { useBrandFonts } from "../../brand/useBrandFonts";
import { Canvas } from "../../components/Canvas";
import { CameraRig } from "./CameraRig";
import { World } from "./World";
import { ProductIntroduction } from "./scenes/ProductIntroduction";

export function Teaser({ project }: { project: VideoProject }) {
  useBrandFonts(Object.values(project.brands));
  const presentation = project.brands[project.presentation];
  return (
    <Canvas brand={presentation}>
      <CameraRig>
        <World project={project} />
      </CameraRig>
      <ProductIntroduction
        name="Product introduction"
        from={614}
        durationInFrames={132}
        brand={presentation}
        style={{
          scale: 0.96,
          transformOrigin: "960px 540px",
          zIndex: 5,
          pointerEvents: "none",
        }}
      />
    </Canvas>
  );
}
