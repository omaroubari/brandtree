import {
  Easing,
  Img,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Canvas } from "../../../components/Canvas";
import { Headline, HeadlineWord } from "../Headline";
import { Guidelines } from "../exhibits/Guidelines";
import { mono, panel } from "../exhibits/styles";

function LogoInner({
  brand,
  entranceFrame,
  exit,
}: {
  brand: VideoBrand;
  entranceFrame: number;
  exit: number;
}) {
  return (
    <Interactive.Div
      name="Product logo motion"
      style={{
        position: "absolute",
        left: 986,
        top: 394,
        fontSize: 96,
        width: 428.57,
        height: 70.29,
        transformOrigin: "top left",
      }}>
      <HeadlineWord entranceFrame={entranceFrame} wordIndex={1} exit={exit}>
        <Img
          src={staticFile(brand.logo.light)}
          alt={`${brand.name} logo`}
          style={{
            width: 428.57,
            height: 70.29,
            objectFit: "contain",
            display: "block",
          }}
          showInTimeline={false}
        />
      </HeadlineWord>
    </Interactive.Div>
  );
}
const LogoClip = Interactive.create({
  Component: LogoInner,
  layout: "absolute-fill",
  schema: {
    exit: {
      type: "number",
      default: 0,
      description: "Word exit",
      min: 0,
      max: 1,
      hiddenFromList: false,
    },
    entranceFrame: {
      type: "number",
      default: 0,
      description: "Word entrance clock (frames)",
      min: 0,
      hiddenFromList: false,
    },
  },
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
        left: 480,
        top: 430,
        width: 1280,
        height: 720,
        transformOrigin: "top left",
        scale: 0.8,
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
        durationInFrames={107}
        brand={presentation}
        exit={interpolate(frame, [109, 125], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        entranceFrame={interpolate(frame, [36, 56], [0, 20], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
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
        text="Introducing"
        style={{
          position: "absolute",
          left: 480,
          top: 400,
          width: 520,
          zIndex: 5,
          fontSize: 96,
          fontWeight: 500,
          lineHeight: 1.12,
          textAlign: "left",
          letterSpacing: "-.06em",
        }}
      />
      <Headline
        name="Product reveal comma"
        from={40}
        durationInFrames={85}
        entranceFrame={interpolate(frame, [40, 60], [0, 20], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [109, 125], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text=","
        style={{
          position: "absolute",
          left: 1414.57,
          top: 400,
          width: 40,
          zIndex: 5,
          fontSize: 96,
          fontWeight: 500,
          lineHeight: 1.12,
          textAlign: "left",
          letterSpacing: "-.06em",
        }}
      />
      <Headline
        name="Product description caption"
        from={60}
        durationInFrames={65}
        entranceFrame={interpolate(frame, [60, 80], [0, 20], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [109, 125], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text="a framework for modern brand websites."
        style={{
          position: "absolute",
          left: 96,
          top: 550,
          width: 1728,
          zIndex: 5,
          fontSize: 96,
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
