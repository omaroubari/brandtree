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
import { Guidelines } from "../exhibits/Guidelines";
import { mono, panel } from "../exhibits/styles";

function LogoInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Product logo motion"
      style={{
        position: "absolute",
        left: 740,
        top: 540,
        width: 440,
        height: 90,
        translate: interpolate(frame, [77, 117], ["0px 0px", "-580px -70px"], {
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        scale: interpolate(frame, [77, 117], [1, 0.63636], {
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transformOrigin: "top left",
        opacity: interpolate(frame, [0, 24], [0, 1], {
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}>
      <Img
        src={staticFile(brand.logo.light)}
        alt={`${brand.name} logo`}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
        showInTimeline={false}
      />
    </Interactive.Div>
  );
}
const LogoClip = Interactive.create({
  Component: LogoInner,
  layout: "absolute-fill",
  schema: {},
});
function GuidelinesInner({
  structureBrand,
  sharingBrand,
  sharing,
}: {
  structureBrand: VideoBrand;
  sharingBrand: VideoBrand;
  sharing: number;
}) {
  const brand = sharing >= 0.5 ? sharingBrand : structureBrand;
  return (
    <Canvas brand={brand}>
      <Guidelines brand={brand} share={sharing >= 0.5} />
    </Canvas>
  );
}
const GuidelinesMotion = Interactive.create({
  Component: GuidelinesInner,
  layout: "absolute-fill",
  schema: {
    sharing: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "Sharing state",
      hiddenFromList: false,
    },
  },
});
function GuidelinesClipInner({
  structureBrand,
  sharingBrand,
}: {
  structureBrand: VideoBrand;
  sharingBrand: VideoBrand;
}) {
  const frame = useCurrentFrame();
  return (
    <GuidelinesMotion
      name="Guidelines choreography"
      structureBrand={structureBrand}
      sharingBrand={sharingBrand}
      sharing={interpolate(frame, [128, 129], [0, 1], {
        easing: Easing.step1,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
      style={{
        position: "absolute",
        left: 586,
        top: 430,
        width: 880,
        height: 665,
        transformOrigin: "top left",
        scale: 0.85,
        translate: interpolate(
          frame,
          [0, 23, 128, 154],
          ["180px 0px", "0px 0px", "0px 0px", "0px -40px"],
          {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
        opacity: interpolate(frame, [0, 24], [0, 1], {
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    />
  );
}
const GuidelinesClip = Interactive.create({
  Component: GuidelinesClipInner,
  layout: "absolute-fill",
  schema: {},
});
function SharingLinkInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Sharing link motion"
      style={{
        position: "absolute",
        left: 610,
        top: 990,
        width: 700,
        height: 75,
        opacity: interpolate(frame, [0, 26], [0, 1], {
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(frame, [0, 26], ["0px 60px", "0px 0px"], {
          easing: Easing.bezier(0.65, 0, 0.35, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}>
      <Canvas brand={brand}>
        <div
          style={{
            ...panel,
            ...mono,
            padding: 24,
            color: "var(--ink)",
            overflowWrap: "anywhere",
          }}>
          {brand.url} ↗
        </div>
      </Canvas>
    </Interactive.Div>
  );
}
const SharingLinkClip = Interactive.create({
  Component: SharingLinkInner,
  layout: "absolute-fill",
  schema: {},
});

export function ProductScene({
  presentation,
  structureBrand,
  sharingBrand,
}: {
  presentation: VideoBrand;
  structureBrand: VideoBrand;
  sharingBrand: VideoBrand;
}) {
  const frame = useCurrentFrame();
  return (
    <>
      <LogoClip
        name="Product signature"
        from={18}
        durationInFrames={360}
        brand={presentation}
      />
      <Headline
        name="Product reveal caption"
        from={36}
        durationInFrames={89}
        entranceFrame={interpolate(frame, [36, 56], [0, 20], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [109, 125], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text="Meet Brandtree."
        style={{
          position: "absolute",
          left: 160,
          top: 220,
          width: 1600,
          zIndex: 5,
          fontSize: 112,
          fontWeight: 500,
          lineHeight: 1.12,
          textAlign: "center",
          letterSpacing: "-.06em",
        }}
      />
      <Headline
        name="Structure caption"
        from={126}
        durationInFrames={114}
        entranceFrame={interpolate(frame, [126, 158], [0, 32], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [224, 240], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text={"Bring structure to\nbrand guidelines."}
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
      <GuidelinesClip
        name="Guidelines panel"
        from={112}
        durationInFrames={266}
        structureBrand={structureBrand}
        sharingBrand={sharingBrand}
      />
      <Headline
        name="Sharing caption"
        from={246}
        durationInFrames={104}
        entranceFrame={interpolate(frame, [246, 286], [0, 40], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [334, 350], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text={"Easy to share.\nEasy to hand off."}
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
      <SharingLinkClip
        name="Sharing link"
        from={240}
        durationInFrames={138}
        brand={sharingBrand}
      />
    </>
  );
}
