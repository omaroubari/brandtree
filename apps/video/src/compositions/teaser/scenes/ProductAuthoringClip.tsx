import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Canvas } from "../../../components/Canvas";
import { Headline } from "../Headline";
import { AuthoringSource } from "../exhibits/AuthoringPages";
import { ProductPageClip } from "./ProductPageClip";
import { PointerCursor } from "../exhibits/PointerCursor";

function ProductAuthoringClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Canvas brand={brand}>
      <Headline
        name="Write pages in Markdown caption"
        from={0.4 * fps}
        durationInFrames={7.6 * fps}
        entranceFrame={interpolate(
          frame,
          [0.4 * fps, 1.6 * fps],
          [0, 1.2 * fps],
          { extrapolateLeft: "clamp", extrapolateRight: "extend" },
        )}
        exit={interpolate(frame, [7.4 * fps, 8 * fps], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        text="Write Markdown. Get a website."
        style={{
          position: "absolute",
          top: 112,
          left: 120,
          width: 1680,
          fontSize: 88,
          fontWeight: 500,
          letterSpacing: "-.06em",
          textAlign: "center",
          lineHeight: 1.12,
        }}
      />
      <Interactive.Div
        name="Logo close-up zoom"
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "960px 540px",
          scale: interpolate(frame, [7.4 * fps, 9.4 * fps + 4], [1, 1.85], {
            easing: Easing.bezier(0.44, 0, 0.34, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}>
        <Interactive.Div
          name="Logo close-up framing"
          style={{
            position: "absolute",
            inset: 0,
            translate: interpolate(
              frame,
              [7.4 * fps, 9.4 * fps + 4],
              ["0px 0px", "-40px 90px"],
              {
                easing: Easing.bezier(0.44, 0, 0.34, 1),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}>
          <div
            style={{
              position: "absolute",
              left: 100,
              right: 100,
              top: 300,
              height: 680,
            }}>
            <Interactive.Div
              name="MDX file entrance and move aside"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 844,
                height: 680,
                zIndex: 2,
                opacity: interpolate(
                  frame,
                  [0, 0.8 * fps, 7.4 * fps, 8 * fps],
                  [0, 1, 1, 0],
                  {
                    easing: [
                      Easing.out(Easing.cubic),
                      Easing.linear,
                      Easing.in(Easing.cubic),
                    ],
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  },
                ),
                translate: interpolate(
                  frame,
                  [0, 0.8 * fps, 1.6 * fps, 2.8 * fps, 7.4 * fps, 8 * fps],
                  [
                    "438px 48px",
                    "438px 0px",
                    "438px 0px",
                    "0px 0px",
                    "0px 0px",
                    "0px -72px",
                  ],
                  {
                    easing: [
                      Easing.out(Easing.cubic),
                      Easing.linear,
                      Easing.bezier(0.44, 0, 0.34, 1),
                      Easing.linear,
                      Easing.in(Easing.cubic),
                    ],
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  },
                ),
                border: "1px solid var(--line)",
                borderRadius: 12,
                overflow: "hidden",
                background: "var(--surface)",
              }}>
              <div
                style={{
                  height: 54,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "0 24px",
                  background: "var(--soft)",
                  borderBottom: "1px solid var(--line)",
                  color: "var(--muted)",
                  // fontFamily: "var(--type-mono)",
                  fontSize: 18,
                }}>
                <span style={{ fontSize: 15 }}>MDX</span>
                {brand.authoringPage?.filename}
              </div>
              <div style={{ height: 624, overflow: "hidden" }}>
                <Interactive.Div
                  name="Scroll authored MDX"
                  style={{
                    translate: interpolate(
                      frame,
                      [
                        0,
                        3 * fps,
                        3.8 * fps,
                        4.2 * fps,
                        5.5 * fps,
                        5.9 * fps,
                        7 * fps,
                        8 * fps,
                      ],
                      [
                        "0px 0px",
                        "0px 0px",
                        "0px -440px",
                        "0px -440px",
                        "0px -1360px",
                        "0px -1360px",
                        "0px -2080px",
                        "0px -2080px",
                      ],
                      {
                        easing: Easing.bezier(0.44, 0, 0.34, 1),
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      },
                    ),
                  }}>
                  <AuthoringSource brand={brand} />
                </Interactive.Div>
              </div>
            </Interactive.Div>
            <ProductPageClip
              name="Expandable logo page"
              brand={brand}
              style={{ overflow: "visible" }}
            />
          </div>
          <Interactive.Div
            name="Logo exhibit cursor"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              zIndex: 10,
              pointerEvents: "none",
              opacity: interpolate(frame, [7.4 * fps, 7.6 * fps], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              translate: interpolate(
                frame,
                [
                  7.4 * fps,
                  (9.4 * fps + 4),
                  (9.8 * fps + 4),
                  (10.3 * fps + 4),
                  (10.5 * fps + 4),
                  (11 * fps + 4),
                  (11.7 * fps + 4),
                ],
                [
                  "1260px 900px",
                  "1042px 382px",
                  "1042px 382px",
                  "1047px 463px",
                  "1047px 463px",
                  "1285px 382px",
                  "1285px 382px",
                ],
                {
                  easing: [
                    Easing.bezier(0.44, 0, 0.34, 1),
                    Easing.bezier(0.44, 0, 0.34, 1),
                    Easing.bezier(0.44, 0, 0.34, 1),
                    Easing.bezier(0.44, 0, 0.34, 1),
                    Easing.bezier(0.44, 0, 0.34, 1),
                    Easing.bezier(0.44, 0, 0.34, 1),
                  ],
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                },
              ),
            }}>
            <div
              data-logo-cursor
              style={{ width: 25, height: 32, lineHeight: 0 }}>
              <PointerCursor
                ink="var(--ink)"
                outline="var(--surface)"
                pressed={
                  (frame >= (9.4 * fps + 4) && frame < (9.5 * fps + 4)) ||
                  (frame >= (10.35 * fps + 4) && frame < (10.45 * fps + 4)) ||
                  (frame >= (11 * fps + 4) && frame < (11 * fps + 4) + 4)
                }
              />
            </div>
          </Interactive.Div>
        </Interactive.Div>
      </Interactive.Div>
    </Canvas>
  );
}

export const ProductAuthoringClip = Interactive.create({
  Component: ProductAuthoringClipInner,
  layout: "absolute-fill",
  schema: {},
});
