import { Easing, interpolate, useCurrentFrame } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Headline } from "../Headline";
import { componentGridScale } from "../exhibits/componentGrid";
import { ProductComponentsClip } from "./ProductComponentsClip";
import { ProductMarkdownClip } from "./ProductMarkdownClip";
import { ProductAuthoringClip } from "./ProductAuthoringClip";

export function ProductScene({
  structureBrand,
}: {
  structureBrand: VideoBrand;
}) {
  const frame = useCurrentFrame();
  return (
    <>
      <div
        data-grid-caption
        style={{
          position: "absolute",
          inset: 0,
          opacity: frame < 140 ? 0 : 1,
          scale: componentGridScale,
          transformOrigin: "960px 540px",
          zIndex: 5,
          pointerEvents: "none",
        }}>
        <Headline
          name="Built-in components caption"
          from={140}
          durationInFrames={126}
          entranceFrame={interpolate(frame, [140, 188], [0, 48], {
            extrapolateLeft: "clamp",
            extrapolateRight: "extend",
          })}
          exit={0}
          text={
            "Use builtin interactive\ncomponents to showcase\nyour brand's primitives"
          }
          style={{
            opacity: interpolate(frame, [250, 266], [1, 0], {
              easing: [
                Easing.bezier(
                  0.33333333333333337,
                  0.6666666666666667,
                  0.6666666666666667,
                  1,
                ),
              ],
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            position: "absolute",
            left: 312,
            top: 392,
            width: 1296,
            zIndex: 5,
            fontSize: 88,
            fontWeight: 500,
            lineHeight: 1.12,
            textAlign: "center",
            letterSpacing: "-.06em",
          }}
        />
      </div>
      <Headline
        name="Semantic Markdown caption"
        from={282}
        durationInFrames={78}
        entranceFrame={interpolate(frame, [282, 318], [0, 36], {
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [344, 360], [0, 1], {
          easing: [Easing.bezier(0.3333333333333333, 0, 0.6666666666666666, 0)],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text={
          "Each component translates to \nsemantic markdown for your agents"
        }
        style={{
          position: "absolute",
          left: 160,
          top: 140,
          width: 1600,
          zIndex: 5,
          fontSize: 84,
          fontWeight: 500,
          lineHeight: 1.12,
          textAlign: "center",
          letterSpacing: "-.06em",
        }}
      />
      <ProductMarkdownClip
        name="Component semantic Markdown"
        from={270}
        durationInFrames={90}
        brand={structureBrand}
        style={{
          overflow: "visible",
          opacity: interpolate(frame, [344, 360], [1, 0], {
            easing: Easing.in(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [344, 360], ["0px 0px", "0px -72px"], {
            easing: Easing.in(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
        trimBefore={4}
      />
      <ProductComponentsClip
        name="Built-in brand components"
        from={132}
        durationInFrames={228}
        brand={structureBrand}
        style={{
          overflow: "visible",
          opacity: interpolate(frame, [344, 360], [1, 0], {
            easing: Easing.in(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [344, 360], ["0px 0px", "0px -72px"], {
            easing: Easing.in(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      <ProductAuthoringClip
        name="Write pages in Markdown"
        from={372}
        durationInFrames={398}
        brand={structureBrand}
      />
    </>
  );
}
