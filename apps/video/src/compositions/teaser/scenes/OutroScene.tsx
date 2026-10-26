import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Headline } from "../Headline";

export function OutroScene() {
  const frame = useCurrentFrame();
  return (
    <div data-outro style={{ position: "absolute", inset: 0 }}>
      <Headline
        name="One link"
        from={42}
        durationInFrames={60}
        text="One link"
        entranceFrame={interpolate(frame, [42, 62], [0, 20], {
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [86, 102], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 132,
          fontWeight: 500,
          lineHeight: 1.12,
          letterSpacing: "-.06em",
          textAlign: "center",
        }}
      />
      <Headline
        name="Your whole brand"
        from={102}
        durationInFrames={72}
        text="Your whole brand"
        entranceFrame={interpolate(frame, [102, 122], [0, 20], {
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [158, 174], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 132,
          fontWeight: 500,
          lineHeight: 1.12,
          letterSpacing: "-.06em",
          textAlign: "center",
        }}
      />
      <Headline
        name="Initialize Brandtree"
        from={174}
        durationInFrames={96}
        text="npx brandtree init"
        entranceFrame={interpolate(frame, [174, 194], [0, 20], {
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={0}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--type-mono)",
          // fontSize: 88,
          fontSize: 132,
          fontWeight: 400,
          lineHeight: 1.12,
          letterSpacing: "-.04em",
          textAlign: "center",
        }}
      />
    </div>
  );
}
