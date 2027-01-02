import type { VideoBrand } from "../../../brand/types";
import {
  Img,
  staticFile,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { Headline } from "../Headline";

const headlineStyle = {
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 124,
  fontWeight: 500,
  lineHeight: 1.12,
  letterSpacing: "-.06em",
  textAlign: "center",
} as const;

export function OutroScene({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  // The three closing chords land at local frames 42, 102 and 174.
  const reveal = interpolate(frame, [174, 202], [0, 1], {
    easing: Easing.bezier(0.22, 0.72, 0.25, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div data-outro style={{ position: "absolute", inset: 0 }}>
      <Headline
        name="Built for people"
        from={42}
        durationInFrames={70}
        text="Built for people."
        entranceFrame={interpolate(frame, [42, 66], [0, 24], {
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [94, 112], [0, 1], {
          easing: Easing.bezier(0.48, 0, 0.48, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={headlineStyle}
      />
      <Headline
        name="Ready for agents"
        from={102}
        durationInFrames={82}
        text="Ready for agents."
        entranceFrame={interpolate(frame, [102, 126], [0, 24], {
          extrapolateLeft: "clamp",
          extrapolateRight: "extend",
        })}
        exit={interpolate(frame, [166, 184], [0, 1], {
          easing: Easing.bezier(0.48, 0, 0.48, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={headlineStyle}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
        }}>
        <div style={{ width: 680, overflow: "hidden" }}>
          <Img
            src={staticFile(brand.logo.light)}
            alt={brand.name}
            style={{
              display: "block",
              width: "100%",
              opacity: reveal,
              translate: `0px ${100 * (1 - reveal)}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
