import type { ReactNode } from "react";
import { Easing, Interactive, interpolate, useCurrentFrame } from "remotion";

/** Camera transforms are literal, editable keyframes; scene timings never move them. */
export function CameraRig({ children }: { children: ReactNode }) {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Camera zoom and bank"
      from={0}
      durationInFrames={1252}
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "960px 540px",
        scale: interpolate(
          frame,
          [0, 252, 282, 356, 380, 652, 667, 682, 982, 997, 1012, 1251],
          [
            0.96, 0.96, 1.65, 1.65, 0.96, 0.96, 0.84, 0.96, 0.96, 0.84, 0.96,
            0.96,
          ],
          {
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
        rotate: interpolate(
          frame,
          [0, 652, 659, 667, 675, 682, 982, 989, 997, 1005, 1012, 1251],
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
        durationInFrames={1252}
        style={{
          position: "absolute",
          width: 6720,
          height: 1080,
          translate: interpolate(
            frame,
            [0, 252, 282, 356, 380, 652, 682, 982, 1012, 1251],
            [
              "0px 0px",
              "0px 0px",
              "-310px -202px",
              "-310px -202px",
              "0px 0px",
              "0px 0px",
              "-2400px 0px",
              "-2400px 0px",
              "-4800px 0px",
              "-4800px 0px",
            ],
            {
              easing: Easing.bezier(0.65, 0, 0.35, 1),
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
