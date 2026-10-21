import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { VideoProject } from "../../brand/types";
import type { ExampleScene } from "../../config";
import { Canvas } from "../../components/Canvas";
import { BrandExhibit } from "./exhibits/BrandExhibit";
import { KineticType } from "./KineticType";
import { worldStops } from "./camera";
import type { Beat } from "./timeline";
import { AssetOrbit } from "./AssetOrbit";

export function WorldBeat({
  beat,
  index,
  project,
}: {
  beat: Beat;
  index: number;
  project: VideoProject;
}) {
  const frame = useCurrentFrame();
  const centered = beat.id === "reveal" || beat.id === "close";
  const presentation = project.brands[project.presentation];
  const example = centered
    ? null
    : project.brands[project.examples[beat.id as ExampleScene]];
  const stop = worldStops[index];
  return (
    <div
      style={{
        position: "absolute",
        left: stop.x,
        top: stop.y,
        width: 1920,
        height: 1080,
      }}>
      {beat.id === "handoff" && example ? (
        <AssetOrbit brand={example} beat={beat} />
      ) : centered ? (
        <>
          <Img
            src={staticFile(presentation.logo.light)}
            style={{
              position: "absolute",
              left: 775,
              top: 250,
              width: 370,
              height: 80,
              objectFit: "contain",
              opacity: 1,
            }}
          />
          <div
            style={{ position: "absolute", top: 400, left: 100, right: 100 }}>
            <KineticType
              beat={beat}
              centered
              size={beat.id === "reveal" ? 128 : 116}
            />
          </div>
          <div
            style={{
              position: "absolute",
              top: beat.id === "reveal" ? 610 : 745,
              left: 100,
              right: 100,
              textAlign: "center",
              fontSize: 25,
              color: "var(--muted)",
              opacity: interpolate(frame - beat.from, [0, 28], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}>
            {beat.id === "reveal"
              ? "Structured. Shareable. Agent-friendly."
              : project.destination}
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 90, top: 330, width: 830 }}>
            <KineticType beat={beat} />
          </div>
          {example ? (
            <div
              style={{
                position: "absolute",
                left: 940,
                top: 220,
                width: 880,
                height: 665,
                borderRadius: 24,
                overflow: "hidden",
              }}>
              <Canvas brand={example}>
                <BrandExhibit beat={beat} brand={example} />
              </Canvas>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
