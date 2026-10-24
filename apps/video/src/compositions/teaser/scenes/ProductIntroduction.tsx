import {
  Easing,
  Img,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Headline, HeadlineWord } from "../Headline";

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
function ProductIntroductionInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <div data-product-introduction style={{ position: "absolute", inset: 0 }}>
      <LogoClip
        name="Product signature"
        from={20}
        durationInFrames={112}
        brand={brand}
        exit={interpolate(frame, [116, 132], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        entranceFrame={interpolate(frame, [36, 56], [0, 20], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        trimBefore={2}
      />
      <Headline
        name="Product reveal caption"
        from={36}
        durationInFrames={96}
        entranceFrame={interpolate(frame, [36, 56], [0, 20], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [116, 132], [0, 1], {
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
        durationInFrames={92}
        entranceFrame={interpolate(frame, [40, 60], [0, 20], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [116, 132], [0, 1], {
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
        from={66}
        durationInFrames={66}
        entranceFrame={interpolate(frame, [66, 86], [0, 20], {
          easing: Easing.linear,
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [116, 132], [0, 1], {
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
    </div>
  );
}

/** The introduction completes its shared exit before the grid shot begins. */
export const ProductIntroduction = Interactive.create({
  Component: ProductIntroductionInner,
  layout: "absolute-fill",
  schema: {},
});
