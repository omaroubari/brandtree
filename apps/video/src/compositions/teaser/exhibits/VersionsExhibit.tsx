import type { VideoBrand } from "../../../brand/types";
import { PdfCard } from "./PdfCard";
import { interpolate } from "remotion";

export function VersionsExhibit({
  brand,
  frame,
}: {
  brand: VideoBrand;
  frame: number;
}) {
  const enter = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      {[
        "guidelines.pdf",
        "guidelines-final.pdf",
        "guidelines-final-v2.pdf",
      ].map((v, i) => (
        <PdfCard
          key={v}
          brand={brand}
          style={{
            left: 50 + i * 195,
            top: 40 + i * 65,
            transform: `rotate(${(i - 1) * 7}deg) translateY(${(1 - enter) * i * 20}px)`,
          }}
        />
      ))}
    </>
  );
}
