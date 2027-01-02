import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { VideoBrand, VideoProject } from "../../brand/types";
import { useBrandFonts } from "../../brand/useBrandFonts";
import { Canvas } from "../../components/Canvas";
import { Teaser } from "./Teaser";
import { Headline } from "./Headline";
import { driveGoalName } from "./driveSearch";
import { driveSearchMotion } from "./timeline";
import { DriveFileList } from "./exhibits/DriveFileList";
import { ProductAuthoringClip } from "./scenes/ProductAuthoringClip";
import { OutroScene } from "./scenes/OutroScene";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

function FileChoice({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <Headline
        name="Which logo?"
        from={4}
        durationInFrames={64}
        text="Which logo is the right one?"
        entranceFrame={frame - 4}
        exit={0}
        style={{
          position: "absolute",
          top: 165,
          width: 1920,
          textAlign: "center",
          fontSize: 96,
          fontWeight: 500,
          letterSpacing: "-.06em",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 180,
          top: 380,
          width: 550,
          height: 414,
          background: brand.dark.background,
          display: "grid",
          placeItems: "center",
          borderRadius: 22,
        }}>
        <Img src={staticFile(brand.logo.dark)} style={{ width: "76%" }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 780,
          top: 380,
          width: 640,
          scale: 1.5,
          transformOrigin: "top left",
        }}>
        <DriveFileList
          frame={driveSearchMotion.openFormat + frame * (60 / 68)}
          motion={driveSearchMotion}
          closeUp
        />
      </div>
    </AbsoluteFill>
  );
}

function DownloadReceipt() {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 8], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 23,
        left: "50%",
        whiteSpace: "nowrap",
        background: "var(--ink)",
        color: "var(--surface)",
        borderRadius: 60,
        padding: "22px 40px",
        fontSize: 42,
        letterSpacing: "-.035em",
        opacity: progress,
        translate: `-50% ${(progress - 1) * 30}px`,
      }}>
      ✓ {driveGoalName} downloaded
    </div>
  );
}

// Keep the transitions on the output clock. Source playback rates should never
// change the speed of an entrance or exit. An eight-frame overlap lets the
// outgoing shot clear before the incoming text reaches full contrast.
function transition(frame: number, start?: number, end?: number) {
  const arrive =
    start === undefined
      ? 1
      : interpolate(frame, [start, start + 15], [0, 1], {
          ...clamp,
          easing: Easing.bezier(0.22, 0.65, 0.32, 1),
        });
  const leave =
    end === undefined
      ? 0
      : interpolate(frame, [end - 13, end], [0, 1], {
          ...clamp,
          easing: Easing.bezier(0.5, 0, 0.7, 1),
        });
  return {
    opacity: arrive * (1 - leave),
    translate: `0px ${48 * (1 - arrive) - 36 * leave}px`,
  };
}

export function Launch({ project }: { project: VideoProject }) {
  useBrandFonts(Object.values(project.brands));
  const presentation = project.brands[project.presentation];
  const brand = project.brands[project.examples.structure];
  const frame = useCurrentFrame();
  const source = <Teaser project={project} />;
  return (
    <Canvas brand={presentation}>
      <Audio src={staticFile("launch.mp3")} />
      <Sequence
        name="Handoff and search"
        from={0}
        trimBefore={36}
        durationInFrames={300}
        playbackRate={300 / 210}
        style={transition(frame, undefined, 210)}>
        {source}
      </Sequence>
      <Sequence
        name="Competing versions"
        from={202}
        durationInFrames={68}
        style={transition(frame, 202, 270)}>
        <FileChoice brand={brand} />
      </Sequence>
      {/* The introduction and signature already have masked word entrances. */}
      <Sequence
        name="Reveal"
        from={262}
        trimBefore={630}
        durationInFrames={96}
        playbackRate={96 / 109}
        style={{ opacity: transition(frame, 262).opacity }}>
        {source}
      </Sequence>
      <Sequence
        name="Component library"
        from={363}
        trimBefore={726}
        durationInFrames={90}
        playbackRate={90 / 98}
        style={{
          ...transition(frame, 363, 461),
          // Ease into a four-column view, compensating for the source camera's
          // continued pullback so the left edge stays outside the shot.
          scale: interpolate(frame, [363, 420, 461], [1, 0.755, 0.855], {
            ...clamp,
            easing: [Easing.out(Easing.quad), Easing.linear],
          }),
        }}>
        <Teaser project={project} overflow="visible" />
      </Sequence>
      <Sequence
        name="Author and download"
        from={453}
        durationInFrames={372}
        style={transition(frame, 453, 825)}>
        <ProductAuthoringClip
          name="Markdown to SVG"
          brand={brand}
          style={{ scale: 0.96 }}
        />
        <Sequence name="Download confirmed" from={338} durationInFrames={34}>
          <DownloadReceipt />
        </Sequence>
      </Sequence>
      <Sequence
        name="PDF context cost"
        from={817}
        trimBefore={496}
        durationInFrames={98}
        playbackRate={98 / 106}
        style={transition(frame, 817, 923)}>
        {source}
      </Sequence>
      {/* Start on the settled swatch. Earlier frames still contain the grid. */}
      <Sequence
        name="Agent-readable swatch"
        from={915}
        trimBefore={860}
        durationInFrames={94}
        playbackRate={94 / 110}
        style={transition(frame, 915)}>
        {source}
      </Sequence>
      <Sequence
        name="Signature"
        from={1017}
        trimBefore={42}
        durationInFrames={213}
        style={{ opacity: transition(frame, 1017).opacity }}>
        <OutroScene brand={presentation} />
      </Sequence>
    </Canvas>
  );
}
