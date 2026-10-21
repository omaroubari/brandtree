import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export function Progress() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        bottom: 0,
        width: "100%",
        height: 3,
        background: "var(--accent)",
        transformOrigin: "left",
        scale: `${interpolate(frame, [0, durationInFrames - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} 1`,
        opacity: 0.65,
      }}
    />
  );
}
