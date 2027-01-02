import type { ReactNode } from "react";
import { Easing, Interactive, interpolate, useCurrentFrame } from "remotion";

/** Camera transforms are literal, editable keyframes; scene timings never move them. */
export function CameraRig({ children }: { children: ReactNode }) {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Camera zoom and bank"
      from={0}
      durationInFrames={1574}
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "960px 540px",
        scale: interpolate(
          frame,
          [
            0, 232, 262, 336, 360, 594, 609, 624, 725, 726, 860, 884, 1304,
            1325, 1346, 1573,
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
            1.2126315789473683 + 0.5, // GRID START ZOOM — frame 726 (higher = closer)
            0.96, // GRID END ZOOM — frame 860 (matches the Markdown scene)
            0.96,
            0.96,
            0.84,
            0.96,
            0.96,
          ],
          {
            easing: [
              Easing.bezier(0.44, 0, 0.34, 1),
              Easing.bezier(0.44, 0, 0.34, 1),
              Easing.bezier(0.44, 0, 0.34, 1),
              Easing.bezier(0.44, 0, 0.34, 1),
              Easing.bezier(0.44, 0, 0.34, 1),
              Easing.bezier(0.44, 0, 0.34, 1),
              Easing.bezier(0.44, 0, 0.34, 1),
              Easing.bezier(0.44, 0, 0.34, 1),
              Easing.bezier(0.44, 0, 0.34, 1),
              // Pull back immediately. Peak speed falls inside the word reveal
              // (734–766), then the camera eases into the wide framing.
              Easing.bezier(0.26, 0.33, 0.32, 1),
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
        rotate: interpolate(
          frame,
          [0, 594, 601, 609, 617, 624, 1304, 1314, 1325, 1336, 1346, 1573],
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
            easing: Easing.bezier(0.44, 0, 0.34, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
      }}>
      <Interactive.Div
        name="Camera position"
        from={0}
        durationInFrames={1574}
        style={{
          position: "absolute",
          width: 6720,
          height: 1080,
          // Fixed center during the grid shot; zoom changes need no pan adjustments.
          translate: interpolate(
            frame,
            [0, 232, 262, 336, 360, 594, 624, 725, 726, 860, 1304, 1346, 1573],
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
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.linear,
                Easing.bezier(0.44, 0, 0.34, 1),
                Easing.bezier(0.45, 0, 0.15, 1),
                Easing.bezier(0.44, 0, 0.34, 1),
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
