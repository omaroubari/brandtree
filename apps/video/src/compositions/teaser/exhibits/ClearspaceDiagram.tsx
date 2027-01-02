import { Img, staticFile } from "remotion";
import type { VideoBrand } from "../../../brand/types";

export function ClearspaceDiagram({
  brand,
  maxHeight,
  trace,
}: {
  brand: VideoBrand;
  maxHeight: number;
  trace?: { progress: number; opacity: number };
}) {
  // Work in logo heights, so the same unit fits both the grid and the page.
  const {
    aspect,
    clearspace: { ratio, unit },
  } = brand.logo;
  const width = aspect + 2 * ratio;
  const height = 1 + 2 * ratio;
  const edge = "color-mix(in srgb, var(--accent) 55%, transparent)";
  return (
    <figure
      style={{
        margin: 0,
        width: "100%",
        maxWidth: (maxHeight * width) / height,
        fontFamily: "var(--type-text)",
        fontSize: 16,
        lineHeight: 1.35,
      }}>
      <div
        style={{
          position: "relative",
          display: "grid",
          aspectRatio: width / height,
          containerType: "inline-size",
          gridTemplateColumns: `${ratio}fr ${aspect}fr ${ratio}fr`,
          gridTemplateRows: `${ratio}fr 1fr ${ratio}fr`,
        }}>
        <Img
          src={staticFile(brand.logo.light)}
          alt={brand.name}
          showInTimeline={false}
          style={{
            gridArea: "2 / 2",
            width: "100%",
            height: "100%",
            minWidth: 0,
            minHeight: 0,
          }}
        />
        {[
          "1 / 1",
          "1 / 2",
          "1 / 3",
          "2 / 3",
          "3 / 3",
          "3 / 2",
          "3 / 1",
          "2 / 1",
        ].map((gridArea, index) => {
          const corner = index % 2 === 0;
          return (
            <span
              key={gridArea}
              style={{
                gridArea,
                display: "grid",
                placeItems: "center",
                minWidth: 0,
                minHeight: 0,
                background: `color-mix(in srgb, var(--accent) ${corner ? 24 : 12}%, transparent)`,
                fontSize: `min(16px, ${(45 * ratio) / width}cqi)`,
                lineHeight: 1,
              }}>
              {corner ? null : "1X"}
            </span>
          );
        })}
        <svg
          data-exhibit-motion={trace ? "logo-clearspace" : undefined}
          viewBox={`0 0 ${width} ${height}`}
          fill="none"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            boxShadow: `inset 0 0 0 1px ${edge}`,
          }}>
          <path
            d={`M0 ${ratio}H${width} M0 ${ratio + 1}H${width} M${ratio} 0V${height} M${ratio + aspect} 0V${height}`}
            stroke={edge}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="3 3"
          />
          {trace && (
            <rect
              width={width}
              height={height}
              pathLength="1"
              stroke="var(--accent)"
              strokeWidth={width / 192}
              opacity={trace.opacity}
              strokeDasharray="1"
              strokeDashoffset={1 - trace.progress}
            />
          )}
        </svg>
      </div>
      <figcaption
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "4px 16px",
          marginTop: 12,
        }}>
        <span>X = {unit}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>
          {Number(((ratio / aspect) * 100).toFixed(2))}% of the logo’s width
        </span>
      </figcaption>
    </figure>
  );
}
