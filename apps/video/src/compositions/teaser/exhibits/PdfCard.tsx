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
          background: brand.dark.background,
          color: brand.dark.foreground,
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
            right: 32,
            top: 34,
            fontFamily: "var(--type-mono)",
            fontSize: 10,
            opacity: 0.65,
          }}>
          IDENTITY SYSTEM
        </div>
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
          {title}
        </div>
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: 12,
            bottom: 0,
            background: brand.dark.primary,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 32,
            right: 32,
            bottom: 26,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "var(--type-mono)",
            fontSize: 10,
          }}>
          <span>
            {brand.name} / Version {brand.version}
          </span>
          <span>01</span>
        </div>
      </div>
    </div>
  );
}
