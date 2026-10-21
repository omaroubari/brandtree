import type { VideoBrand } from "../../../brand/types";
import { PdfCard } from "./PdfCard";
import { panel, mono } from "./styles";
import { interpolate } from "remotion";

export function PdfContextExhibit({
  brand,
  frame,
}: {
  brand: VideoBrand;
  frame: number;
}) {
  return (
    <>
      <PdfCard brand={brand} style={{ left: 20, top: 60 }} />
      <div
        style={{
          ...panel,
          position: "absolute",
          left: 410,
          top: 190,
          width: 450,
          padding: 32,
        }}>
        <div style={mono}>AGENT CONTEXT</div>
        {["Colour values?", "Type styles?", "Logo rules?"].map((s, i) => (
          <div
            key={s}
            style={{
              fontSize: 30,
              padding: "22px 0",
              borderBottom: "1px solid var(--line)",
              opacity: interpolate(frame, [i * 8, i * 8 + 12], [0.3, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}>
            {s}
          </div>
        ))}
        <div style={{ ...mono, marginTop: 24 }}>Still needs extracting.</div>
      </div>
    </>
  );
}
