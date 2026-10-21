import type { VideoProject } from "../../brand/types";
import { useBrandFonts } from "../../brand/useBrandFonts";
import { Canvas } from "../../components/Canvas";
import { CameraRig } from "./CameraRig";
import { World } from "./World";

export function Teaser({ project }: { project: VideoProject }) {
  useBrandFonts(Object.values(project.brands));
  return (
    <Canvas brand={project.brands[project.presentation]}>
      <CameraRig>
        <World project={project} />
      </CameraRig>
    </Canvas>
  );
}
