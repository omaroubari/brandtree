import {
  Html5Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VideoProject } from "../../brand/types";
import { useBrandFonts } from "../../brand/useBrandFonts";
import { Canvas } from "../../components/Canvas";
import { CameraRig } from "./CameraRig";
import { World } from "./World";
import { ProductIntroduction } from "./scenes/ProductIntroduction";

export function Teaser({ project }: { project: VideoProject }) {
  useBrandFonts(Object.values(project.brands));
  const presentation = project.brands[project.presentation];
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const musicVolume = interpolate(
    frame,
    [durationInFrames - 2 * fps, durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <Canvas brand={presentation}>
      <Html5Audio
        src={staticFile("audio/thats-right-short-version-preview.mp3")}
        volume={musicVolume}
        name="That's Right — Short Version (preview)"
      />
      <CameraRig>
        <World project={project} />
      </CameraRig>
      <ProductIntroduction
        name="Product introduction"
        from={594}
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
