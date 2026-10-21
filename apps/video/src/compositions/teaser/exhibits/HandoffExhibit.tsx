import type { VideoBrand } from "../../../brand/types";
import { PdfCard } from "./PdfCard";
import { interpolate } from "remotion";

export function HandoffExhibit({
  brand,
  frame,
}: {
  brand: VideoBrand;
  frame: number;
}) {
  return (
    <>
      <PdfCard
        brand={brand}
        style={{
          left: 250,
          top: 110,
          rotate: interpolate(frame, [0, 24], ["6deg", "4deg"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
    </>
  );
}
