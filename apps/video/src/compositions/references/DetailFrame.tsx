import { useBrandFonts } from "../../brand/useBrandFonts";
import type { VideoBrand } from "../../brand/types";
import { Canvas } from "../../components/Canvas";

export function DetailFrame({ brand }: { brand: VideoBrand }) {
  useBrandFonts([brand]);
  return (
    <Canvas brand={brand}>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 203,
          fontFamily: "var(--type-mono)",
          fontSize: 19,
          color: "var(--muted)",
        }}>
        COLOUR. TYPE. CHARACTER.
      </div>
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 255,
          fontSize: 96,
          fontWeight: 500,
          letterSpacing: "-.06em",
        }}>
        Every detail. In harmony.
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 840,
          fontSize: 23,
          color: "var(--muted)",
        }}>
        One source of truth. A website your whole team can use.
      </div>
    </Canvas>
  );
}
