import type { CSSProperties } from "react";
import { Img, staticFile } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { pdfPageScale, type PdfPageOffset } from "../pdfMotion";

/** A flat 16:9 guidelines cover with blank pages added as assets arrive. */
export function PdfCard({
  brand,
  title = "Brand\nGuidelines",
  pageCount = 0,
  pageOffsets,
  borderRadius = 12,
  style,
}: {
  brand: VideoBrand;
  title?: string;
  pageCount?: number;
  pageOffsets?: PdfPageOffset[];
  borderRadius?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      data-pdf-document
      style={{
        position: "absolute",
        width: 600,
        height: 337.5,
        ...style,
      }}>
      {Array.from({ length: pageCount }, (_, index) => (
        <div
          key={index}
          data-pdf-page={index + 1}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: pageCount - index,
            translate: `${pageOffsets?.[index]?.x ?? (index + 1) * 5}px ${pageOffsets?.[index]?.y ?? -(index + 1) * 5}px`,
            scale: pageOffsets?.[index]?.scale ?? pdfPageScale(index + 1),
            rotate: `${pageOffsets?.[index]?.rotation ?? 0}deg`,
            background: "var(--card)",
            border: "1px solid var(--line)",
            boxSizing: "border-box",
            borderRadius,
          }}></div>
      ))}
      <div
        data-pdf-cover
        style={{
          position: "absolute",
          inset: 0,
          zIndex: pageCount + 1,
          overflow: "hidden",
          borderRadius,
          background: "var(--accent)",
          color: "var(--on-accent)",
          padding: 32,
          boxSizing: "border-box",
          border: "1px solid var(--line)",
        }}>
        <Img
          src={staticFile(brand.logo.dark)}
          alt={`${brand.name} guidelines cover`}
          style={{
            position: "absolute",
            left: 32,
            top: 28,
            width: 160,
            height: 38,
            objectFit: "contain",
            objectPosition: "left center",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 32,
            top: 112,
            fontSize: 64,
            fontWeight: 500,
            letterSpacing: "-.065em",
            lineHeight: 0.98,
            whiteSpace: "pre-line",
          }}>
          {title.split(/(\bGuidelines\b)/i).map((part, index) =>
            part.toLowerCase() === "guidelines" ? (
              <span key={index} style={{ opacity: 0.65 }}>
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </div>
        <div
          style={{
            position: "absolute",
            left: 32,
            right: 32,
            bottom: 26,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "var(--type-display)",
            fontSize: 10,
          }}>
          <span>01</span>
          <span style={{ opacity: 0.65 }}>
            {brand.name} / Version {brand.version}
          </span>
        </div>
      </div>
    </div>
  );
}
