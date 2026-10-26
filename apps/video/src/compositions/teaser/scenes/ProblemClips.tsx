import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Canvas } from "../../../components/Canvas";
import { AssetOrbit, orbitAssetCount } from "../AssetOrbit";
import { arrivedPageCount } from "../assetFlight";
import { pdfCoverPose, pdfStackPose, pdfStackPageOffsets } from "../pdfMotion";
import { beats, driveSearchMotion, handoffMotion } from "../timeline";
import { PdfCard } from "../exhibits/PdfCard";
import { DriveFolder, PromptComposer } from "../StudioWidgets";

function OrbitMotionInner({
  brand,
  clock,
}: {
  brand: VideoBrand;
  clock: number;
}) {
  const pose = pdfCoverPose(clock);
  return (
    <AssetOrbit
      brand={brand}
      beat={beats[0]}
      frameOverride={clock}
      centerY={540}
      gather={{
        from: 118,
        gapFrames: 6,
        travelFrames: 24,
        x: pose.x,
        y: pose.y,
        scale: pose.scale,
      }}
    />
  );
}
const OrbitMotion = Interactive.create({
  Component: OrbitMotionInner,
  layout: "absolute-fill",
  schema: {
    clock: {
      type: "number",
      default: 0,
      description: "Orbit and gathering clock",
      hiddenFromList: false,
    },
  },
});
function OrbitClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <OrbitMotion
      name="Orbit choreography"
      brand={brand}
      style={{ overflow: "visible" }}
      clock={interpolate(frame, [0, 118, 208], [0, 118, 208], {
        easing: Easing.linear,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
    />
  );
}
export const OrbitClip = Interactive.create({
  Component: OrbitClipInner,
  layout: "absolute-fill",
  schema: {},
});

function PdfMotionInner({
  brand,
  assemblyFrame,
  dockFrame,
  jump,
  borderRadius,
  title,
}: {
  brand: VideoBrand;
  assemblyFrame: number;
  dockFrame: number;
  jump: number;
  borderRadius: number;
  title: string;
}) {
  const { fps } = useVideoConfig();
  const pose = pdfStackPose(assemblyFrame, dockFrame, jump);
  const pageCount =
    jump > 0
      ? 0
      : arrivedPageCount(
          assemblyFrame - 118,
          fps,
          orbitAssetCount(brand),
          handoffMotion.gapFrames,
          handoffMotion.travelFrames,
        );
  return (
    <Canvas brand={brand} transparent>
      <div
        data-pdf-assembly
        style={{
          position: "absolute",
          left: pose.x,
          top: pose.y,
          width: 600,
          height: 337.5,
          translate: "-50% -50%",
          scale: pose.scale,
          rotate: interpolate(
            dockFrame,
            [208, 210, 214.5, 220],
            ["0deg", "2.5deg", "-2.5deg", "0deg"],
            {
              easing: Easing.bezier(0.45, 0, 0.55, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}>
        <PdfCard
          brand={brand}
          title={title}
          borderRadius={borderRadius}
          pageCount={pageCount}
          pageOffsets={pdfStackPageOffsets(dockFrame, pageCount, pose)}
        />
      </div>
    </Canvas>
  );
}
const PdfMotion = Interactive.create({
  Component: PdfMotionInner,
  layout: "absolute-fill",
  schema: {
    assemblyFrame: {
      type: "number",
      default: 110,
      description: "PDF assembly clock",
      hiddenFromList: false,
    },
    dockFrame: {
      type: "number",
      default: 208,
      description: "PDF docking clock",
      hiddenFromList: false,
    },
    jump: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "PDF jump",
      hiddenFromList: false,
    },
    borderRadius: {
      type: "number",
      default: 38,
      min: 0,
      hiddenFromList: false,
      description: "Page corners",
    },
    title: {
      type: "string",
      default: "Brand\nGuidelines",
      description: "Cover title",
    },
  },
});
function PdfClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <PdfMotion
      name="PDF choreography"
      brand={brand}
      borderRadius={38}
      title={"Brand\nGuidelines"}
      assemblyFrame={interpolate(frame, [0, 8, 98], [110, 118, 208], {
        easing: Easing.linear,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
      dockFrame={interpolate(frame, [98, 122, 340], [208, 220, 450], {
        easing: Easing.linear,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
      jump={interpolate(frame, [320, 330, 340], [0, 0.5, 1], {
        easing: [Easing.in(Easing.cubic), Easing.out(Easing.cubic)],
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
    />
  );
}
export const PdfClip = Interactive.create({
  Component: PdfClipInner,
  layout: "absolute-fill",
  schema: {
    "style.zIndex": {
      type: "number",
      default: 4,
      integer: true,
      description: "Layer depth",
      hiddenFromList: false,
    },
  },
});

function DriveClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <Canvas brand={brand} transparent>
      <DriveFolder
        name="Drive choreography"
        brandName={brand.name}
        folderLabel="Handover Files"
        width={730}
        motion={driveSearchMotion}
        frame={interpolate(frame + 20, [4, 240], [0, 240], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        entranceProgress={interpolate(frame, [12, 36], [0, 1], {
          easing: [Easing.bezier(0.22, 1, 0.36, 1)],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        jumpProgress={interpolate(frame, [204, 214, 224], [0, 0.5, 1], {
          easing: [Easing.in(Easing.cubic), Easing.out(Easing.cubic)],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{ position: "absolute", transformOrigin: "center center" }}
        from={12}
        durationInFrames={212}
        trimBefore={12}
      />
    </Canvas>
  );
}
export const DriveClip = Interactive.create({
  Component: DriveClipInner,
  layout: "absolute-fill",
  schema: {
    "style.zIndex": {
      type: "number",
      default: 3,
      integer: true,
      description: "Layer depth",
      hiddenFromList: false,
    },
  },
});

function ComposerClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <Canvas brand={brand} transparent>
      <Interactive.Div
        name="Composer focus"
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "1180px 753px",
          scale: interpolate(frame, [128, 170], [1, 2.1], {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [128, 170],
            ["0px 0px", "-220px -113px"],
            {
              easing: Easing.bezier(0.65, 0, 0.35, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
          opacity: interpolate(frame, [0, 26], [0, 1], {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}>
        <PromptComposer
          name="Composer choreography"
          brand={brand}
          frame={frame - 12}
          prompt="Use these brand guidelines to design the q4 report"
          modelLabel="GPT 6.1 Sol Medium"
          borderRadius={32}
          expansionProgress={interpolate(frame, [24, 50], [0, 1], {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          attachmentProgress={interpolate(frame, [40, 60], [0, 1], {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          attachmentScale={interpolate(frame, [40, 50, 60], [0.72, 1.045, 1], {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          typingProgress={interpolate(frame, [60, 122], [0, 1], {
            easing: Easing.linear,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          cursorProgress={interpolate(frame, [122, 134], [0, 1], {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          tooltipProgress={interpolate(frame, [140, 154], [0, 1], {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          style={{ position: "absolute", left: 360, top: 470 }}
        />
      </Interactive.Div>
    </Canvas>
  );
}
export const ComposerClip = Interactive.create({
  Component: ComposerClipInner,
  layout: "absolute-fill",
  schema: {},
});
