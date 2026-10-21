import {
  Easing,
  Img,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Canvas } from "../../../components/Canvas";
import { Headline } from "../Headline";
import { AgentDataExhibit } from "../exhibits/AgentDataExhibit";

function AgentClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <Interactive.Div
      name="Agent exit"
      style={{
        position: "absolute",
        inset: 0,
        opacity: interpolate(
          frame,
          [durationInFrames - 18, durationInFrames],
          [1, 0],
          {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
        translate: interpolate(
          frame,
          [durationInFrames - 18, durationInFrames],
          ["0px 0px", "0px -50px"],
          {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
      }}>
      <Interactive.Div
        name="Agent entrance"
        style={{
          position: "absolute",
          left: 586,
          top: 430,
          width: 880,
          height: 665,
          scale: 0.85,
          transformOrigin: "top left",
          opacity: interpolate(frame, [0, 24], [0, 1], {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [0, 24], ["0px 70px", "0px 0px"], {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}>
        <Canvas brand={brand}>
          <AgentDataExhibit brand={brand} />
        </Canvas>
      </Interactive.Div>
    </Interactive.Div>
  );
}
const AgentClip = Interactive.create({
  Component: AgentClipInner,
  layout: "absolute-fill",
  schema: {},
});
function SignatureInner({
  brand,
  destination,
}: {
  brand: VideoBrand;
  destination: string;
}) {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Closing signature motion"
      style={{
        position: "absolute",
        inset: 0,
        opacity: interpolate(frame, [0, 24], [0, 1], {
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(frame, [0, 24], ["0px 70px", "0px 0px"], {
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}>
      <Img
        src={staticFile(brand.logo.light)}
        alt={`${brand.name} logo`}
        showInTimeline={false}
        style={{
          position: "absolute",
          left: 775,
          top: 500,
          width: 370,
          height: 80,
          objectFit: "contain",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 100,
          top: 650,
          right: 100,
          textAlign: "center",
          fontSize: 25,
          color: "var(--muted)",
        }}>
        {destination}
      </div>
    </Interactive.Div>
  );
}
const SignatureClip = Interactive.create({
  Component: SignatureInner,
  layout: "absolute-fill",
  schema: {},
});
export function OutcomeScene({
  presentation,
  agentBrand,
  destination,
}: {
  presentation: VideoBrand;
  agentBrand: VideoBrand;
  destination: string;
}) {
  const frame = useCurrentFrame();
  return (
    <>
      <Headline
        name="Agent access caption"
        from={36}
        durationInFrames={114}
        entranceFrame={interpolate(frame, [36, 60], [0, 24], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [134, 150], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text={"Agent-friendly\nby design."}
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
      <AgentClip
        name="Structured agent data"
        from={30}
        durationInFrames={120}
        brand={agentBrand}
      />
      <SignatureClip
        name="Closing signature"
        from={150}
        durationInFrames={120}
        brand={presentation}
        destination={destination}
      />
      <Headline
        name="Closing caption"
        from={156}
        durationInFrames={114}
        entranceFrame={interpolate(frame, [156, 188], [0, 32], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [254, 270], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text={"Your brand,\nready to share."}
        style={{
          position: "absolute",
          left: 100,
          top: 170,
          width: 1720,
          zIndex: 5,
          fontSize: 104,
          fontWeight: 500,
          lineHeight: 1.12,
          textAlign: "center",
          letterSpacing: "-.06em",
        }}
      />
    </>
  );
}
