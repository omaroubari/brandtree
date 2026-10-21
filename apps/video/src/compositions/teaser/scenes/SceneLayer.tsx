import type { CSSProperties, ReactNode } from "react";
import { Easing, Interactive, interpolate } from "remotion";

export const move = (
  frame: number,
  enterAt: number,
  exitAt: number,
  a: number,
  b: number,
) =>
  interpolate(frame, [enterAt, exitAt], [a, b], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Timings use the owning scene's local clock. Layers stay mounted when hidden. */
export function SceneLayer({
  name,
  frame,
  enterAt,
  exitAt,
  style,
  children,
  interactive = true,
  enterFrames = 24,
}: {
  name: string;
  frame: number;
  enterAt: number;
  exitAt: number;
  style?: CSSProperties;
  children: ReactNode;
  interactive?: boolean;
  enterFrames?: number;
}) {
  const enter = move(frame, enterAt, enterAt + enterFrames, 0, 1);
  const exit = move(frame, exitAt - 18, exitAt, 0, 1);
  const opacity = enter * (1 - exit);
  if (!interactive) {
    return (
      <div
        data-layer={name}
        style={{
          position: "absolute",
          inset: 0,
          opacity,
          visibility: opacity === 0 ? "hidden" : "visible",
          translate: `0px ${(1 - enter) * 70 - exit * 50}px`,
          ...style,
        }}>
        {children}
      </div>
    );
  }
  return (
    <Interactive.Div
      name={name}
      data-layer={name}
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        visibility: opacity === 0 ? "hidden" : "visible",
        translate: `0px ${(1 - enter) * 70 - exit * 50}px`,
        ...style,
      }}>
      {children}
    </Interactive.Div>
  );
}
