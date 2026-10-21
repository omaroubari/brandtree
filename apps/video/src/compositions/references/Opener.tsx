import { useBrandFonts } from "../../brand/useBrandFonts";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { VideoBrand } from "../../brand/types";
import { Canvas } from "../../components/Canvas";

export function Opener({ brand }: { brand: VideoBrand }) {
  useBrandFonts([brand]);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = (start: number) =>
    spring({
      frame: frame - start,
      fps,
      config: { damping: 200, stiffness: 110 },
      durationInFrames: 32,
    });
  const line2 = reveal(42);
  const line3 = reveal(53);
  return (
    <Canvas brand={brand}>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 235,
          fontSize: 19,
          color: "var(--muted)",
          fontFamily: "var(--type-mono)",
          opacity: reveal(6),
        }}>
        FROM IDENTITY TO EXPERIENCE
      </div>
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 305,
          fontSize: 112,
          lineHeight: 1.04,
          fontWeight: 500,
          letterSpacing: "-0.065em",
        }}>
        <div
          style={{
            opacity: reveal(8),
            transform: `translateY(${(1 - reveal(8)) * 22}px)`,
          }}>
          Your brand.
        </div>
        <div
          style={{
            opacity: line2,
            transform: `translateY(${(1 - line2) * 30}px)`,
          }}>
          One living
        </div>
        <div
          style={{
            color: "var(--accent)",
            opacity: line3,
            transform: `translateY(${(1 - line3) * 30}px)`,
          }}>
          system.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 747,
          fontSize: 27,
          lineHeight: 1.4,
          color: "var(--muted)",
          opacity: reveal(78),
          transform: `translateY(${(1 - reveal(78)) * 12}px)`,
        }}>
        A shared home for your identity.
        <br />
        Built with Brandtree.
      </div>
    </Canvas>
  );
}
