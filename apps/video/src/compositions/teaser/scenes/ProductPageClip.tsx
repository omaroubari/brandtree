import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { AuthoringPage } from "../exhibits/AuthoringPages";

function ProductPageClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Interactive.Div
      name="Wipe generated page out of MDX"
      style={{
        position: "absolute",
        left: interpolate(frame, [7.4 * fps, 9.4 * fps + 4], [876, 0], {
          easing: Easing.bezier(0.44, 0, 0.34, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        top: interpolate(frame, [7.4 * fps, 9.4 * fps + 4], [0, -200], {
          easing: Easing.bezier(0.44, 0, 0.34, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        width: interpolate(frame, [7.4 * fps, 9.4 * fps + 4], [844, 1720], {
          easing: Easing.bezier(0.44, 0, 0.34, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        height: interpolate(frame, [7.4 * fps, 9.4 * fps + 4], [680, 880], {
          easing: Easing.bezier(0.44, 0, 0.34, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        zIndex: frame >= 7.4 * fps ? 3 : 1,
        visibility: frame < 1.6 * fps ? "hidden" : "visible",
        translate: interpolate(
          frame,
          [1.6 * fps, 2.8 * fps],
          ["-438px 0px", "0px 0px"],
          {
            easing: Easing.bezier(0.44, 0, 0.34, 1),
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
          justifyContent: "space-between",
          flexShrink: 0,
          boxSizing: "border-box",
          padding: "0 24px",
          background: "var(--soft)",
          borderBottom: "1px solid var(--line)",
          fontSize: 18,
        }}>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            color: "var(--muted)",
          }}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0 }}
            aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <ellipse cx="12" cy="12" rx="4" ry="9" />
            <path d="M3 12h18" />
          </svg>
          {brand.authoringPage?.url}
        </span>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
        <Interactive.Div
          name="Scroll generated page"
          style={{
            width: 842,
            margin: "0 auto",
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
                7.4 * fps,
                9.4 * fps + 4,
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
                "0px -1128px",
              ],
              {
                easing: Easing.bezier(0.44, 0, 0.34, 1),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}>
          <AuthoringPage
            brand={brand}
            interaction={{
              toolbarSpace: interpolate(frame, [7.4 * fps, 9.4 * fps + 4], [0, 1], {
                easing: Easing.bezier(0.44, 0, 0.34, 1),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              hover: interpolate(frame, [(8.6 * fps + 4), (8.9 * fps + 4)], [0, 1], {
                easing: Easing.out(Easing.cubic),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              formatHover: interpolate(
                frame,
                [(9.2 * fps + 4), (9.4 * fps + 4), (10.35 * fps + 4), (10.5 * fps + 4)],
                [0, 1, 1, 0],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                },
              ),
              formatOpen: interpolate(
                frame,
                [(9.4 * fps + 4), (9.6 * fps + 4), (10.35 * fps + 4), (10.5 * fps + 4)],
                [0, 1, 1, 0],
                {
                  easing: Easing.out(Easing.cubic),
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                },
              ),
              svgSelected: frame >= (10.4 * fps + 4),
              downloadHover: interpolate(
                frame,
                [(10.8 * fps + 4), (11 * fps + 4)],
                [0, 1],
                {
                  easing: Easing.out(Easing.cubic),
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                },
              ),
              downloadPress: interpolate(
                frame,
                [
                  (11 * fps + 4),
                  (11 * fps + 4) + 1,
                  (11 * fps + 4) + 4,
                  (11 * fps + 4) + 7,
                ],
                [0, 1, 1, 0],
                {
                  easing: Easing.out(Easing.cubic),
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                },
              ),
            }}
          />
        </Interactive.Div>
      </div>
    </Interactive.Div>
  );
}

export const ProductPageClip = Interactive.create({
  Component: ProductPageClipInner,
  layout: "absolute-fill",
  schema: {},
});
