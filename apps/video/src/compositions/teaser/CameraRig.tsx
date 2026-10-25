import type { ReactNode } from "react";
import { Easing, Interactive, interpolate, useCurrentFrame } from "remotion";

/** Camera transforms are literal, editable keyframes; scene timings never move them. */
export function CameraRig({ children }: { children: ReactNode }) {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Camera zoom and bank"
      from={0}
      durationInFrames={1637}
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "960px 540px",
        scale: interpolate(
          frame,
          [
            0, 252, 282, 356, 380, 652, 667, 682, 783, 784, 918, 942, 1367,
            1382, 1397, 1636,
          ],
          [
            0.96,
            0.96,
            1.65,
            1.65,
            0.96,
            0.96,
            0.84,
            0.96,
            0.96,
            1.2126315789473683 + 0.5, // GRID START ZOOM — frame 784 (higher = closer)
            0.96, // GRID END ZOOM — frame 918 (matches the Markdown scene)
            0.96,
            0.96,
            0.84,
            0.96,
            0.96,
          ],
          {
            easing: [
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.linear,
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
              Easing.bezier(0.65, 0, 0.35, 1),
            ],
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
        rotate: interpolate(
          frame,
          [0, 652, 659, 667, 675, 682, 1367, 1374, 1382, 1390, 1397, 1636],
          [
            "0deg",
            "0deg",
            "0.425deg",
            "0deg",
            "-0.425deg",
            "0deg",
            "0deg",
            "0.425deg",
            "0deg",
            "-0.425deg",
            "0deg",
            "0deg",
          ],
          {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
      }}>
      <Interactive.Div
        name="Camera position"
        from={0}
        durationInFrames={1637}
        style={{
          position: "absolute",
          width: 6720,
          height: 1080,
          // Fixed center during the grid shot; zoom changes need no pan adjustments.
          translate: interpolate(
            frame,
            [0, 252, 282, 356, 380, 652, 682, 783, 784, 918, 1367, 1397, 1636],
            [
              "0px 0px",
              "0px 0px",
              "-310px -202px",
              "-310px -202px",
              "0px 0px",
              "0px 0px",
              "-2400px 0px",
              "-2400px 0px",
              "-2400px 0px",
              "-2400px 0px",
              "-2400px 0px",
              "-4800px 0px",
              "-4800px 0px",
            ],
            {
              easing: [
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.linear,
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
                Easing.bezier(0.65, 0, 0.35, 1),
              ],
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}>
        {children}
      </Interactive.Div>
    </Interactive.Div>
  );
}
