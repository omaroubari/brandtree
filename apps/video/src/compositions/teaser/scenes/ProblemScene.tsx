import { Easing, interpolate, useCurrentFrame } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Headline } from "../Headline";
import { OrbitClip, PdfClip, DriveClip, ComposerClip } from "./ProblemClips";

/** Every lifetime is an independent source-editable clip. All starts are local frames. */
export function ProblemScene({
  handoffBrand,
  versionsBrand,
  contextBrand,
}: {
  handoffBrand: VideoBrand;
  versionsBrand: VideoBrand;
  contextBrand: VideoBrand;
}) {
  const frame = useCurrentFrame();
  return (
    <>
      <OrbitClip
        name="Assets gather into the PDF"
        from={0}
        durationInFrames={228}
        brand={handoffBrand}
        style={{ zIndex: 3, overflow: "visible" }}
      />
      <Headline
        name="Handoff caption"
        from={48}
        durationInFrames={60}
        entranceFrame={interpolate(frame, [48, 80], [0, 32], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [94, 110], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text="Traditional brand handoff is messy"
        style={{
          position: "absolute",
          left: 260,
          top: 459,
          width: 1400,
          zIndex: 5,
          fontSize: 96,
          fontWeight: 500,
          lineHeight: 1.12,
          textAlign: "center",
          letterSpacing: "-.06em",
        }}
      />
      <PdfClip
        name="Guidelines PDF"
        from={110}
        durationInFrames={340}
        brand={versionsBrand}
        style={{
          zIndex: interpolate(frame, [439, 440], [4, 1], {
            easing: Easing.step1,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      <DriveClip
        name="Drive handover folder"
        from={220}
        durationInFrames={224}
        brand={versionsBrand}
        style={{
          zIndex: interpolate(frame, [433, 434], [3, 1], {
            easing: Easing.step1,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      <Headline
        name="File search caption"
        from={336}
        durationInFrames={108}
        entranceFrame={interpolate(frame, [336, 388], [0, 52], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [428, 442], [0, 1], {
          easing: [Easing.bezier(0.3333333333333333, 0, 0.6666666666666666, 0)],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text={"Clients often struggle to\nfind and use the right files"}
        style={{
          position: "absolute",
          left: 160,
          top: 170,
          width: 1600,
          zIndex: 5,
          fontSize: 84,
          fontWeight: 500,
          lineHeight: 1.12,
          textAlign: "center",
          letterSpacing: "-.06em",
        }}
      />
      <ComposerClip
        name="Prompt composer"
        from={410}
        durationInFrames={232}
        brand={contextBrand}
        style={{ zIndex: 2 }}
      />
      <Headline
        name="Agent context caption"
        from={552}
        durationInFrames={90}
        entranceFrame={interpolate(frame, [552, 580], [0, 28], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [690, 706], [0, 1], {
          easing: [Easing.bezier(0.3333333333333333, 0, 0.6666666666666666, 0)],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text="And it isn't agent-friendly"
        style={{
          position: "absolute",
          left: 160,
          top: 170,
          width: 1600,
          zIndex: 5,
          fontSize: 84,
          fontWeight: 500,
          lineHeight: 1.12,
          textAlign: "center",
          letterSpacing: "-.06em",
        }}
      />
    </>
  );
}
