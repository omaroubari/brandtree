import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { VideoBrand } from "./brand";
import { Canvas, Footer, IdentityCard, Masthead } from "./components";

// Coordinates are composition geometry; all identity values arrive through props.
const cards = [
  { x: 1030, y: 245, w: 660, h: 185, dx: 70, dy: -90, r: 9 },
  { x: 1030, y: 450, w: 320, h: 290, dx: -105, dy: 95, r: -11 },
  { x: 1370, y: 450, w: 320, h: 290, dx: 135, dy: -5, r: 12 },
  { x: 1030, y: 760, w: 660, h: 102, dx: -5, dy: 50, r: -6 },
];
export function Opener({ brand }: { brand: VideoBrand }) {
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
  const settle = spring({
    frame: frame - 22,
    fps,
    config: { damping: 22, stiffness: 85 },
    durationInFrames: 57,
  });
  return (
    <Canvas brand={brand}>
      <Masthead brand={brand} label="A HOME FOR EVERY BRAND" />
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
      {cards.map((c, i) => (
        <IdentityCard
          key={`${c.x}-${c.y}`}
          brand={brand}
          kind={i}
          style={{
            left: c.x,
            top: c.y,
            width: c.w,
            height: c.h,
            opacity: interpolate(frame, [0, 12], [0.55, 1], {
              extrapolateRight: "clamp",
            }),
            transform: `translate(${c.dx * (1 - settle)}px,${c.dy * (1 - settle)}px) rotate(${c.r * (1 - settle)}deg)`,
          }}
        />
      ))}
      <Footer label="01 / THE LIVING SYSTEM" />
    </Canvas>
  );
}
