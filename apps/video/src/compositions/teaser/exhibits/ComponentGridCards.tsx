import type { ReactNode } from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { componentGrid, gridBounds } from "./componentGrid";
import {
  itemPulse,
  loopPhase,
  scanPulse,
  sampleCycle,
  traceLoop,
  type ExhibitMotion,
} from "./componentMotion";

type AnimatedBrandProps = ExhibitMotion & { brand: VideoBrand };

function GridCard({
  children,
  entrance,
  span = 1,
}: {
  children: ReactNode;
  entrance: number;
  span?: number;
}) {
  return (
    <div
      data-grid-exhibit
      style={{
        minWidth: 0,
        height: componentGrid.rowHeight,
        gridColumn: `span ${span}`,
        padding: componentGrid.padding,
        borderRight: "1px solid var(--drawing-line)",
        borderBottom: "1px solid var(--drawing-line)",
        background: "var(--surface)",
        boxSizing: "border-box",
      }}>
      <div style={{ height: "100%", opacity: entrance }}>{children}</div>
    </div>
  );
}

function CardContent({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}>
      <div
        data-component-label
        style={{
          fontFamily: "var(--type-text)",
          fontSize: 16,
          lineHeight: "24px",
          letterSpacing: ".04em",
          color: "var(--muted)",
        }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function LogoColorways({ brand }: AnimatedBrandProps) {
  // Colorways keep cycling while the shared detail clock pauses for the copy action.
  const frame = useCurrentFrame();
  const ways = brand.logo.colorways;
  const way = ways[Math.floor(loopPhase(frame) * ways.length)];
  if (!way) return null;
  return (
    <CardContent title="04 / Logo colorways">
      <div
        data-exhibit-motion="logo-colorways"
        data-colorway-id={way.id}
        style={{
          display: "grid",
          placeItems: "center",
          flex: 1,
          padding: 32,
          border: "1px solid var(--line)",
          background: way.bg,
          color: way.fg,
          borderRadius: 24,
        }}>
        <div
          role="img"
          aria-label={`${brand.name} ${way.label ?? way.id}`}
          style={{
            width: "80%",
            maxWidth: 400,
            aspectRatio: brand.logo.aspect,
            background: way.fg,
            maskImage: `url("${staticFile(brand.logo.light)}")`,
            maskSize: "contain",
            maskRepeat: "no-repeat",
            maskPosition: "center",
          }}
        />
      </div>
    </CardContent>
  );
}

function FontWeights({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  return (
    <CardContent title="05 / Font weights">
      <div
        data-exhibit-motion="font-weights"
        style={{ display: "grid", flex: 1 }}>
        {brand.typography.weights.slice(0, 6).map((weight, index, weights) => (
          <div
            key={`${weight.name}-${weight.weight}`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
              borderTop: "1px solid var(--line)",
              position: "relative",
            }}>
            <span
              style={{
                fontFamily: "var(--type-display)",
                fontWeight: weight.weight,
                fontStyle: weight.italic ? "italic" : "normal",
                fontSize: 36,
                translate: `${6 * itemPulse(microFrame, index, weights.length, 48) * motionAmount}px 0px`,
              }}>
              {weight.name}
            </span>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "100%",
                height: 1,
                background: "var(--accent)",
                opacity:
                  itemPulse(microFrame, index, weights.length, 48) *
                  motionAmount *
                  0.55,
              }}
            />
            <span
              style={{
                fontFamily: "var(--type-mono)",
                color: "var(--muted)",
                fontSize: 24,
              }}>
              {weight.weight}
            </span>
          </div>
        ))}
      </div>
    </CardContent>
  );
}

function Glyphs({ microFrame, motionAmount }: ExhibitMotion) {
  const sets = [
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "abcdefghijklmnopqrstuvwxyz",
    "0123456789 &@#%!?+",
  ];
  return (
    <CardContent title="06 / Glyphs">
      <div
        data-exhibit-motion="glyphs"
        style={{
          display: "grid",
          gap: 20,
          fontFamily: "var(--type-display)",
          fontSize: 36,
          lineHeight: 1.3,
          wordBreak: "break-all",
        }}>
        {sets.map((chars, row) => (
          <div
            key={chars}
            style={{
              borderTop: row === 0 ? "1px solid var(--line)" : undefined,
              paddingTop: row === 0 ? 12 : 0,
              color: row === 2 ? "var(--muted)" : "var(--ink)",
            }}>
            {[...chars].map((char, index) => (
              <span
                key={`${index}-${char}`}
                style={{
                  display: "inline-block",
                  whiteSpace: "pre",
                  opacity:
                    0.72 +
                    0.28 *
                      scanPulse(microFrame, index, chars.length, 60 + row * 8) *
                      motionAmount,
                  translate: `0px ${-4 * scanPulse(microFrame, index, chars.length, 60 + row * 8) * motionAmount}px`,
                }}>
                {char}
              </span>
            ))}
          </div>
        ))}
      </div>
    </CardContent>
  );
}

function ContrastMatrix({
  brand,
  microFrame,
  motionAmount,
}: AnimatedBrandProps) {
  const colors = brand.swatches.slice(0, 3);
  return (
    <CardContent title="07 / Contrast matrix">
      <table
        data-exhibit-motion="contrast-matrix"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          tableLayout: "fixed",
          fontSize: 18,
        }}>
        <thead>
          <tr>
            <th
              style={{
                textAlign: "left",
                fontWeight: 400,
                padding: "0 0 12px",
                color: "var(--muted)",
              }}>
              Text on →
            </th>
            {colors.map((color) => (
              <th
                key={color.name}
                style={{
                  textAlign: "left",
                  paddingBottom: 12,
                  fontWeight: 400,
                  overflowWrap: "anywhere",
                }}>
                {color.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {brand.contrast.map((row, index) => (
            <tr key={colors[index].name}>
              <th
                style={{
                  textAlign: "left",
                  paddingRight: 8,
                  fontWeight: 400,
                  overflowWrap: "anywhere",
                }}>
                {colors[index].name}
              </th>
              {row.map((cell, column) => (
                <td
                  key={colors[column].name}
                  style={{
                    position: "relative",
                    height: 76,
                    padding: 6,
                    boxSizing: "border-box",
                    background: cell.same
                      ? "var(--soft)"
                      : colors[column].color,
                    color: cell.same ? "var(--muted)" : colors[index].color,
                    border: "2px solid var(--surface)",
                  }}>
                  <div
                    style={{
                      fontFamily: "var(--type-mono)",
                      fontSize: 26,
                      translate: `0px ${-3 * scanPulse(microFrame, index * colors.length + column, colors.length ** 2, 72) * motionAmount}px`,
                      textDecoration:
                        !cell.same && !cell.passes ? "line-through" : undefined,
                    }}>
                    {cell.same ? "—" : cell.ratio.toFixed(2)}
                  </div>
                  {!cell.same ? (
                    <div
                      style={{
                        fontSize: 16,
                        opacity:
                          0.65 +
                          0.35 *
                            scanPulse(
                              microFrame,
                              index * colors.length + column,
                              colors.length ** 2,
                              72,
                            ) *
                            motionAmount,
                      }}>
                      {cell.grade}
                    </div>
                  ) : null}
                  <div
                    style={{
                      position: "absolute",
                      inset: 2,
                      border: "1px solid currentColor",
                      opacity:
                        scanPulse(
                          microFrame,
                          index * colors.length + column,
                          colors.length ** 2,
                          72,
                        ) *
                        motionAmount *
                        0.55,
                      pointerEvents: "none",
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </CardContent>
  );
}

export function ComponentGridCards({
  brand,
  logoEntrance,
  typeEntrance,
  libraryEntrance,
  microFrame,
  motionAmount,
}: ExhibitMotion & {
  brand: VideoBrand;
  logoEntrance: number;
  typeEntrance: number;
  libraryEntrance: number;
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "grid",
        width: gridBounds.width,
        gridTemplateColumns: `repeat(${componentGrid.columns}, ${componentGrid.columnWidth}px)`,
        gridTemplateRows: `repeat(${componentGrid.rows}, ${componentGrid.rowHeight}px)`,
        gap: 0,
        borderTop: "1px solid var(--drawing-line)",
        borderLeft: "1px solid var(--drawing-line)",
        boxSizing: "border-box",
        background: "var(--surface)",
      }}>
      {/* The outside ring gives the shot depth and deliberately extends past the frame. */}
      {(
        [
          ["top-colorways", LogoColorways],
          ["top-glyphs", Glyphs],
          ["top-brandmark", Brandmark],
          ["top-weights", FontWeights],
          ["top-colours", SwatchStrip],
        ] as const
      ).map(([id, Exhibit]) => (
        <GridCard key={id} entrance={libraryEntrance}>
          <Exhibit
            brand={brand}
            microFrame={microFrame}
            motionAmount={motionAmount}
          />
        </GridCard>
      ))}
      <GridCard entrance={libraryEntrance}>
        <SwatchStrip
          brand={brand}
          microFrame={microFrame}
          motionAmount={motionAmount}
        />
      </GridCard>
      {/* The retained palette is rendered separately so it can become the page exhibit. */}
      <div
        aria-hidden="true"
        style={{
          borderRight: "1px solid var(--drawing-line)",
          borderBottom: "1px solid var(--drawing-line)",
        }}
      />
      <GridCard entrance={logoEntrance}>
        <LogoClearspace
          brand={brand}
          microFrame={microFrame}
          motionAmount={motionAmount}
        />
      </GridCard>
      <GridCard entrance={typeEntrance}>
        <TypeSpecimen
          brand={brand}
          microFrame={microFrame}
          motionAmount={motionAmount}
        />
      </GridCard>
      <GridCard entrance={libraryEntrance}>
        <Brandmark
          brand={brand}
          microFrame={microFrame}
          motionAmount={motionAmount}
        />
      </GridCard>
      <GridCard entrance={libraryEntrance}>
        <ContrastMatrix
          brand={brand}
          microFrame={microFrame}
          motionAmount={motionAmount}
        />
      </GridCard>
      <div
        data-grid-caption-cell
        style={{
          gridColumn: "span 2",
          padding: componentGrid.padding,
          borderRight: "1px solid var(--drawing-line)",
          borderBottom: "1px solid var(--drawing-line)",
          boxSizing: "border-box",
        }}
      />
      <GridCard entrance={libraryEntrance}>
        <ContrastMatrix
          brand={brand}
          microFrame={microFrame}
          motionAmount={motionAmount}
        />
      </GridCard>
      {/* Fill the released column so the rows below keep their existing positions. */}
      <GridCard entrance={libraryEntrance}>
        <Brandmark
          brand={brand}
          microFrame={microFrame}
          motionAmount={motionAmount}
        />
      </GridCard>
      {(
        [
          ["lower-brandmark", Brandmark],
          ["lower-colorways", LogoColorways],
          ["lower-weights", FontWeights],
          ["lower-glyphs", Glyphs],
          ["lower-colours", SwatchStrip],
          ["bottom-colours", SwatchStrip],
          ["bottom-weights", FontWeights],
          ["bottom-brandmark", Brandmark],
          ["bottom-clearspace", LogoClearspace],
          ["bottom-colorways", LogoColorways],
        ] as const
      ).map(([id, Exhibit]) => (
        <GridCard key={id} entrance={libraryEntrance}>
          <Exhibit
            brand={brand}
            microFrame={microFrame}
            motionAmount={motionAmount}
          />
        </GridCard>
      ))}
    </div>
  );
}

function LogoClearspace({
  brand,
  microFrame,
  motionAmount,
}: AnimatedBrandProps) {
  // Fit the artwork AND its padding. Both dimensions use the configured aspect/ratio.
  const { ratio, unit } = brand.logo.clearspace;
  const logoHeight = Math.min(
    64,
    460 / (brand.logo.aspect + 2 * ratio),
    120 / (1 + 2 * ratio),
  );
  const pad = logoHeight * ratio;
  const trace = traceLoop(microFrame, 12);
  const zoneWidth = logoHeight * brand.logo.aspect + pad * 2;
  const zoneHeight = logoHeight + pad * 2;
  return (
    <CardContent title="02 / Logo clearspace">
      <div style={{ flex: 1, display: "grid", placeItems: "center" }}>
        <div
          style={{
            position: "relative",
            padding: pad,
            outline:
              "1px dashed color-mix(in srgb, var(--accent) 35%, transparent)",
          }}>
          <Img
            src={staticFile(brand.logo.light)}
            alt={`${brand.name} clearspace`}
            showInTimeline={false}
            style={{
              display: "block",
              height: logoHeight,
              width: logoHeight * brand.logo.aspect,
            }}
          />
          <svg
            data-exhibit-motion="logo-clearspace"
            width={zoneWidth}
            height={zoneHeight}
            viewBox={`0 0 ${zoneWidth} ${zoneHeight}`}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1"
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              opacity: trace.opacity * motionAmount,
            }}>
            <rect
              x="0.5"
              y="0.5"
              width={zoneWidth - 1}
              height={zoneHeight - 1}
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - trace.progress}
            />
          </svg>
          <span
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              height: pad,
              borderLeft: "1px solid var(--accent)",
              paddingLeft: 5,
              fontFamily: "var(--type-mono)",
              fontSize: 16,
            }}>
            x
          </span>
        </div>
      </div>
      <div style={{ fontSize: 17, color: "var(--muted)" }}>x = {unit}</div>
    </CardContent>
  );
}

function TypeSpecimen({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  const samples = ["Aa", "Rr", "Gg"];
  const cycle = sampleCycle(microFrame, samples.length, 24);
  return (
    <CardContent title="03 / Type specimen">
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 18 }}>
        <div
          data-exhibit-motion="type-specimen"
          style={{
            position: "relative",
            width: 300,
            height: 240,
            flexShrink: 0,
            fontFamily: "var(--type-display)",
            fontSize: 200,
            fontWeight: 500,
            letterSpacing: "-.04em",
            lineHeight: 1.1,
          }}>
          <span
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              opacity: 1 - cycle.blend,
              translate: `0px ${-10 * cycle.blend * motionAmount}px`,
            }}>
            {samples[cycle.current]}
          </span>
          <span
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              opacity: cycle.blend,
              translate: `0px ${10 * (1 - cycle.blend) * motionAmount}px`,
            }}>
            {samples[cycle.next]}
          </span>
        </div>
        <div style={{ fontSize: 26, lineHeight: 1.2 }}>
          <div style={{ color: "var(--muted)", fontSize: 16, marginBottom: 6 }}>
            Display
          </div>
          {brand.typography.displayName}
        </div>
      </div>
    </CardContent>
  );
}

function Brandmark({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  return (
    <CardContent title="08 / Brandmark">
      <div
        data-exhibit-motion="brandmark"
        style={{ flex: 1, display: "grid", placeItems: "center" }}>
        <Img
          src={staticFile(brand.logo.mark)}
          alt={`${brand.name} brandmark`}
          showInTimeline={false}
          style={{
            width: 160,
            height: 160,
            objectFit: "contain",
            translate: `0px ${-6 * itemPulse(microFrame, 0, 1) * motionAmount}px`,
          }}
        />
      </div>
    </CardContent>
  );
}

function SwatchStrip({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  const secondary = brand.swatches.filter(
    (swatch) => swatch.category !== "primary",
  );
  const colors = (secondary.length ? secondary : brand.swatches).slice(0, 3);
  return (
    <CardContent title="09 / Colour studies">
      <div
        data-exhibit-motion="colour-studies"
        style={{ display: "flex", gap: 4, flex: 1 }}>
        {colors.map((color, index) => (
          <div
            key={color.name}
            style={{
              flex: 1,
              minWidth: 0,
              background: color.color,
              color: color.on,
              padding: 12,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}>
            <span style={{ fontSize: 24, overflowWrap: "anywhere" }}>
              {color.name}
            </span>
            <span
              style={{
                fontFamily: "var(--type-mono)",
                fontSize: 20,
                overflowWrap: "anywhere",
                translate: `0px ${-4 * itemPulse(microFrame, index, colors.length) * motionAmount}px`,
              }}>
              {color.color}
            </span>
          </div>
        ))}
      </div>
    </CardContent>
  );
}
