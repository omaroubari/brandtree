import { interpolate, useCurrentFrame, Easing } from "remotion";
import type { Beat } from "./timeline";
import type { CSSProperties } from "react";

/** Words have stable layout boxes; only their ink moves. No font-loading reflow. */
export function KineticType({
  beat,
  text = beat.title,
  staggerFrames = 4,
  enterFrames = 16,
  style,
  size = 96,
  centered = false,
  delayInFrames = 0,
  entranceTiming,
  referenceDuration = 40,
  exitAtFrame = beat.from + beat.duration - 16,
}: {
  beat: Beat;
  text?: string;
  staggerFrames?: number;
  enterFrames?: number;
  style?: CSSProperties;
  size?: number;
  centered?: boolean;
  delayInFrames?: number;
  entranceTiming?: { from: number; duration: number };
  referenceDuration?: number;
  /** Absolute frame where the headline starts leaving. */
  exitAtFrame?: number;
}) {
  const currentFrame = useCurrentFrame();
  const frame =
    (currentFrame - beat.from - delayInFrames - (entranceTiming?.from ?? 0)) *
    (entranceTiming ? referenceDuration / entranceTiming.duration : 1);
  const exit = interpolate(
    currentFrame,
    [exitAtFrame, exitAtFrame + 16],
    [0, 1],
    {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const fontSize = typeof style?.fontSize === "number" ? style.fontSize : size;
  const lines = text.split("\n").map((line) => line.split(" "));
  const problem =
    beat.id === "handoff" || beat.id === "versions" || beat.id === "pdf";
  return (
    <div
      style={{
        fontSize,
        lineHeight: 1.12,
        fontWeight: 500,
        letterSpacing: "-.06em",
        textAlign: centered ? "center" : "left",
        color: "var(--ink)",
        ...style,
      }}>
      {lines.map((words, lineIndex) => (
        <div key={lineIndex} style={{ whiteSpace: "nowrap" }}>
          {words.map((word, index) => {
            const order =
              lines
                .slice(0, lineIndex)
                .reduce((count, line) => count + line.length, 0) + index;
            const enter = interpolate(
              frame,
              [
                6 + order * staggerFrames,
                6 + enterFrames + order * staggerFrames,
              ],
              [0, 1],
              {
                easing: Easing.inOut(Easing.cubic),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            );
            return (
              <span
                key={`${index}-${word}`}
                style={{
                  display: "inline-block",
                  overflow: "hidden",
                  padding: ".12em .045em .18em",
                  margin: "-.12em -.045em -.18em",
                }}>
                <span
                  style={{
                    display: "inline-block",
                    transformOrigin: "50% 80%",
                    opacity: enter * (1 - exit),
                    color:
                      !problem && (lineIndex > 0 || beat.id === "reveal")
                        ? "var(--accent)"
                        : "inherit",
                    translate: `0px ${(1 - enter - exit) * (fontSize + 12)}px`,
                  }}>
                  {word}
                  {index < words.length - 1 ? "\u00a0" : ""}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
