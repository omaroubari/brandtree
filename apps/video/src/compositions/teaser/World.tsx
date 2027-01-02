import { Interactive } from "remotion";
import type { VideoProject } from "../../brand/types";
import { ProblemScene } from "./scenes/ProblemScene";
import { ProductScene } from "./scenes/ProductScene";
import { OutroScene } from "./scenes/OutroScene";

/** Timed stages overlap during camera travel; children use the stage's local clock. */
export function World({ project }: { project: VideoProject }) {
  const example = (id: keyof VideoProject["examples"]) =>
    project.brands[project.examples[id]];
  return (
    <>
      <Interactive.Div
        name="The problem"
        from={0}
        durationInFrames={654}
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          overflow: "visible",
          left: 0,
          top: 0,
        }}>
        <ProblemScene
          handoffBrand={example("handoff")}
          versionsBrand={example("versions")}
          contextBrand={example("pdf")}
        />
      </Interactive.Div>
      <Interactive.Div
        name="The product"
        from={594}
        durationInFrames={770}
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          overflow: "visible",
          left: 2400,
          top: 0,
        }}>
        <ProductScene structureBrand={example("structure")} />
      </Interactive.Div>
      <Interactive.Div
        name="The outcome"
        from={1304}
        durationInFrames={270}
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          overflow: "hidden",
          left: 4800,
          top: 0,
        }}>
        <OutroScene brand={project.brands[project.presentation]} />
      </Interactive.Div>
    </>
  );
}
