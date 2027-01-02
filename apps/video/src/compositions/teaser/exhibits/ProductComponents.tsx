import type { CSSProperties } from "react";
import type { VideoBrand } from "../../../brand/types";
import { comparisonBorder } from "./styles";
import { ComponentGridCards } from "./ComponentGridCards";
import {
  componentGrid,
  componentGridScale,
  gridBounds,
  gridToScene,
  paletteGridBounds,
} from "./componentGrid";

export function componentSwatches(brand: VideoBrand) {
  const primary = brand.swatches.filter(
    (swatch) => swatch.category === "primary",
  );
  return primary.length ? primary : brand.swatches.slice(0, 2);
}

function Palette({
  brand,
  motionAmount,
  translation,
  contentX,
  contentY,
  contentWidth,
  cardScale,
}: {
  brand: VideoBrand;
  motionAmount: number;
  translation: number;
  contentX: number;
  contentY: number;
  contentWidth: number;
  cardScale: number;
}) {
  const swatches = componentSwatches(brand);
  const originalContent = gridToScene({
    x: paletteGridBounds.x + componentGrid.padding + 1,
    y: paletteGridBounds.y + componentGrid.padding + 1 + 36,
  });
  const originalWidth =
    (paletteGridBounds.width -
      componentGrid.padding * 2 -
      2 -
      2 * (swatches.length - 1)) /
    swatches.length;
  const originalHeight =
    paletteGridBounds.height - componentGrid.padding * 2 - 2 - 36;
  return (
    <div
      data-component-palette
      data-exhibit-motion="palette"
      style={{ position: "relative", height: "100%" }}>
      {swatches.map((swatch, index) => (
        <div
          key={swatch.name}
          data-swatch-color={swatch.color}
          data-stationary-swatch={index > 0 ? "true" : undefined}
          style={{
            position: "absolute",
            // Counter the moving card for neighboring swatches, preserving their world pose.
            left:
              index === 0
                ? 0
                : (originalContent.x +
                    index * (originalWidth + 2) * componentGridScale -
                    contentX) /
                  cardScale,
            top: index === 0 ? 0 : (originalContent.y - contentY) / cardScale,
            scale: index === 0 ? 1 : componentGridScale / cardScale,
            transformOrigin: "top left",
            width:
              index === 0
                ? originalWidth + (contentWidth - originalWidth) * translation
                : originalWidth,
            height: index === 0 ? "100%" : originalHeight,
            boxSizing: "border-box",
            zIndex: index === 0 ? 2 : 1,
            opacity: index === 0 ? 1 : 1 - translation,
            overflow: "hidden",
            minWidth: 0,
            padding: index === 0 ? 28 - 8 * motionAmount : 20,
            background: swatch.color,
            color: swatch.on,
            display: "flex",
            flexDirection: "column",
            borderRadius: "24px",
          }}>
          <div
            style={{
              fontSize: index === 0 ? 30 + 18 * translation : 30,
              fontWeight: 500,
              overflowWrap: "anywhere",
            }}>
            {swatch.name}
          </div>
          <div
            style={{
              marginTop: "auto",
              position: "relative",
              fontFamily: "var(--type-mono)",
              fontSize: index === 0 ? 16 + 8 * translation : 16,
              overflowWrap: "anywhere",
            }}>
            {swatch.color}
          </div>
        </div>
      ))}
    </div>
  );
}

export type ProductComponentsProps = {
  brand: VideoBrand;
  paletteEntrance: number;
  logoEntrance: number;
  typeEntrance: number;
  libraryEntrance: number;
  microFrame: number;
  translation: number;
};

export function ProductComponents({
  brand,
  paletteEntrance,
  logoEntrance,
  typeEntrance,
  libraryEntrance,
  microFrame,
  translation,
}: ProductComponentsProps) {
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  // Keep the selected swatch mounted while it travels from the drawing to the comparison.
  const gridPalettePosition = gridToScene(paletteGridBounds);
  const paletteX = mix(gridPalettePosition.x, 140, translation);
  const paletteY = mix(gridPalettePosition.y, 400, translation);
  const cardScale = mix(componentGridScale, 1, translation);
  const paletteWidth = mix(paletteGridBounds.width, 760, translation);
  const cellPadding = mix(componentGrid.padding, 40, translation);
  const border = comparisonBorder(translation);
  const contentInset = cellPadding + border.borderWidth;
  const labelGap = 24;
  const usageSpace = brand.componentMarkdown.usage ? 88 * translation : 0;
  return (
    <div
      style={
        {
          position: "absolute",
          inset: 0,
          "--drawing-line":
            "color-mix(in srgb, var(--ink) 22%, var(--surface))",
        } as CSSProperties
      }>
      <div
        data-component-grid
        style={{
          position: "absolute",
          left: gridBounds.x,
          top: gridBounds.y,
          width: gridBounds.width,
          scale: componentGridScale,
          transformOrigin: `${960 - gridBounds.x}px ${540 - gridBounds.y}px`,
          opacity: 1 - translation,
        }}>
        <ComponentGridCards
          brand={brand}
          logoEntrance={logoEntrance}
          typeEntrance={typeEntrance}
          libraryEntrance={libraryEntrance}
          microFrame={microFrame}
          motionAmount={1 - translation}
        />
      </div>
      <div
        data-components-comparison
        style={{ position: "absolute", inset: 0 }}>
        <div
          data-palette-exhibit
          style={{
            position: "absolute",
            left: paletteX,
            top: paletteY + 60 * (1 - paletteEntrance) * cardScale,
            width: paletteWidth,
            scale: cardScale,
            transformOrigin: "top left",
            height: mix(paletteGridBounds.height, 560, translation),
            padding: cellPadding,
            opacity: paletteEntrance,
            ...border,
            background: "var(--surface)",
            overflow: "visible",
            boxSizing: "border-box",
          }}>
          <div
            style={{
              height: 16,
              marginBottom: labelGap,
              color: "var(--muted)",
              fontFamily: "var(--type-text)",
              lineHeight: "24px",
              boxSizing: "border-box",
              fontSize: 22 + 2 * translation,
            }}>
            <span style={{ opacity: 1 - translation }}>
              01 / {brand.guidelines?.sections[0]?.title ?? "Primary colours"}
            </span>
            <span
              style={{
                position: "absolute",
                left: cellPadding,
                opacity: translation,
              }}>
              Color Swatch component
            </span>
          </div>
          <div
            style={{
              height: `calc(100% - ${24 + labelGap + usageSpace}px)`,
            }}>
            <Palette
              brand={brand}
              motionAmount={1 - translation}
              translation={translation}
              contentX={paletteX + contentInset * cardScale}
              contentY={
                paletteY + (contentInset + 24 + labelGap) * cardScale
              }
              contentWidth={paletteWidth - contentInset * 2}
              cardScale={cardScale}
            />
          </div>
          {brand.componentMarkdown.usage ? (
            <p
              data-component-usage
              style={{
                margin: "28px 0px 0px",
                color: "var(--muted)",
                fontSize: 24,
                lineHeight: 1.4,
                opacity: translation,
              }}>
              {brand.componentMarkdown.usage}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
