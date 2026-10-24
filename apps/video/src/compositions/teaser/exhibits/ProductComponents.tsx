import type { CSSProperties } from "react";
import type { VideoBrand } from "../../../brand/types";
import { PointerCursor } from "./PointerCursor";
import { ComponentGridCards } from "./ComponentGridCards";
import {
  componentGrid,
  componentGridScale,
  gridBounds,
  gridToScene,
  paletteGridBounds,
} from "./componentGrid";
import { itemPulse } from "./componentMotion";

export function componentSwatches(brand: VideoBrand) {
  const primary = brand.swatches.filter(
    (swatch) => swatch.category === "primary",
  );
  return primary.length ? primary : brand.swatches.slice(0, 2);
}

function CopyIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5">
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  );
}

/** Like ColorSwatch, the whole field copies its source CSS value. No clipboard side effects. */
function Palette({
  brand,
  hover,
  pressed,
  microFrame,
  motionAmount,
  translation,
  contentX,
  contentY,
  contentWidth,
  cardScale,
}: {
  brand: VideoBrand;
  hover: number;
  pressed: boolean;
  microFrame: number;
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
          data-copy-color={swatch.color}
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
            filter:
              index === 0
                ? `brightness(${pressed ? 0.97 : 1 + hover * 0.05})`
                : undefined,
          }}>
          <div
            style={{
              fontSize: index === 0 ? 30 + 18 * translation : 30,
              fontWeight: 500,
              paddingRight: index === 0 ? 28 : 0,
              overflowWrap: "anywhere",
            }}>
            {swatch.name}
          </div>
          <div
            data-copy-control={index === 0 ? "selected" : undefined}
            style={{
              position: "absolute",
              right: 24,
              top: 24,
              width: 26,
              height: 26,
              opacity: index === 0 ? hover : 0,
            }}>
            <CopyIcon />
          </div>
          <div
            style={{
              marginTop: "auto",
              position: "relative",
              fontFamily: "var(--type-mono)",
              fontSize: index === 0 ? 16 + 8 * translation : 16,
              overflowWrap: "anywhere",
              translate: `0px ${-3 * itemPulse(microFrame, index, swatches.length) * motionAmount}px`,
            }}>
            {swatch.color}
          </div>
        </div>
      ))}
    </div>
  );
}

function CopyToast({ value, progress }: { value: string; progress: number }) {
  return (
    <div
      data-color-copy-toast
      style={{
        position: "absolute",
        left: 1700,
        top: 1040,
        width: 480,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: 28,
        boxSizing: "border-box",
        background: "var(--card)",
        color: "var(--ink)",
        border: "1px solid var(--line)",
        borderRadius: 24,
        boxShadow: "0 8px 28px color-mix(in srgb, var(--ink) 10%, transparent)",
        opacity: progress,
        translate: `0px ${(1 - progress) * 28}px`,
      }}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5">
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
      <div style={{ flex: 1, fontSize: 28, lineHeight: 1.4 }}>
        <div style={{ fontWeight: 500 }}>Color copied</div>
        <div style={{ color: "var(--muted)", fontSize: 26 }}>
          {value} copied.
        </div>
      </div>
      <span style={{ color: "var(--muted)", fontSize: 25 }}>×</span>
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
  cursor: number;
  hover: number;
  pressed: boolean;
  feedback: number;
  translation: number;
};

/** Pure pose renderer: seeking backwards never leaves stale hover/copy state. */
export function ProductComponents({
  brand,
  paletteEntrance,
  logoEntrance,
  typeEntrance,
  libraryEntrance,
  microFrame,
  cursor,
  hover,
  pressed,
  feedback,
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
            border: "1px solid var(--drawing-line)",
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
              hover={hover}
              pressed={pressed}
              microFrame={microFrame}
              motionAmount={1 - translation}
              translation={translation}
              contentX={paletteX + (cellPadding + 1) * cardScale}
              contentY={
                paletteY + (cellPadding + 1 + 24 + labelGap) * cardScale
              }
              contentWidth={paletteWidth - cellPadding * 2 - 2}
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
        <div
          data-components-pointer
          style={{
            position: "absolute",
            left: mix(
              paletteX + (paletteWidth + 80) * cardScale,
              paletteX +
                (cellPadding +
                  (paletteWidth - cellPadding * 2) /
                    componentSwatches(brand).length -
                  37) *
                  cardScale,
              cursor,
            ),
            top: mix(
              paletteY + (cellPadding + 24 + labelGap + 90) * cardScale,
              paletteY + (cellPadding + 24 + labelGap + 37) * cardScale,
              cursor,
            ),
            scale: cardScale,
            transformOrigin: "top left",
            opacity: Math.min(1, cursor * 4) * (1 - translation),
            pointerEvents: "none",
          }}>
          <PointerCursor
            ink="var(--ink)"
            outline="var(--card)"
            pressed={pressed}
          />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          scale: componentGridScale,
          transformOrigin: "960px 540px",
          pointerEvents: "none",
        }}>
        <CopyToast
          value={componentSwatches(brand)[0].color}
          progress={feedback}
        />
      </div>
    </div>
  );
}
