import { ColorwayPanel } from "./ColorwayPanel";
import type { ReactNode } from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { ClearspaceDiagram } from "./ClearspaceDiagram";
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
  // Colorways keep cycling independently of the shared detail clock.
  const frame = useCurrentFrame();
  const ways = brand.logo.colorways;
  const way = ways[Math.floor(loopPhase(frame) * ways.length)];
  if (!way) return null;
  return (
    <CardContent title="08 / Logo colorways">
      <div
        data-exhibit-motion="logo-colorways"
        data-colorway-id={way.id}
        style={{
          display: "grid",
          gridTemplateRows: "1fr 24px",
          gap: 12,
          flex: 1,
        }}>
        <ColorwayPanel brand={brand} way={way} logo={brand.logo.light} />
      </div>
    </CardContent>
  );
}

function FontWeights({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  return (
    <CardContent title="09 / Font weights">
      <div
        data-exhibit-motion="font-weights"
        style={{
          display: "grid",
          flex: 1,
          borderBottom: "1px solid var(--line)",
        }}>
        {brand.typography.weights.slice(0, 6).map((weight, index, weights) => (
          <div
            key={`${weight.name}-${weight.weight}`}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              alignContent: "center",
              alignItems: "baseline",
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
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                translate: `${6 * itemPulse(microFrame, index, weights.length, 48) * motionAmount}px 0px`,
              }}>
              {weight.name}
            </span>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: -1,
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
                fontSize: 20,
                lineHeight: 1,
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
    { label: "Uppercase", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
    { label: "Lowercase", chars: "abcdefghijklmnopqrstuvwxyz" },
    { label: "Numerals", chars: "0123456789" },
    { label: "Punctuation", chars: ".,;:!?‘’“”()[]{}/\\&@#%*+−=" },
  ];
  return (
    <CardContent title="10 / Glyphs">
      <div
        data-exhibit-motion="glyphs"
        style={{ display: "grid", flex: 1, alignContent: "space-between" }}>
        {sets.map(({ label, chars }, row) => (
          <div
            key={label}
            style={{
              borderTop: "1px solid var(--line)",
              paddingTop: 6,
              display: "grid",
              gap: 4,
            }}>
            <span
              style={{
                fontFamily: "var(--type-text)",
                fontSize: 16,
                fontWeight: 500,
                lineHeight: "20px",
                color: "var(--muted)",
              }}>
              {label}
            </span>
            <div
              style={{
                fontFamily: "var(--type-display)",
                fontSize: 28,
                fontWeight: 400,
                lineHeight: 1.25,
                letterSpacing: ".01em",
                color: "var(--ink)",
              }}>
              {[...chars].map((char, index) => {
                const pulse =
                  scanPulse(microFrame, index, chars.length, 60 + row * 8) *
                  motionAmount;
                return (
                  <span
                    key={char}
                    style={{
                      display: "inline-block",
                      opacity: 0.72 + 0.28 * pulse,
                      translate: `0px ${-4 * pulse}px`,
                    }}>
                    {char}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </CardContent>
  );
}

function TypeScale({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  return (
    <CardContent title="06 / Type scale">
      <div
        data-exhibit-motion="type-scale"
        style={{
          display: "grid",
          flex: 1,
          gridAutoRows: "1fr",
          borderBottom: "1px solid var(--line)",
        }}>
        {brand.typography.scale.map((step, index, steps) => (
          <div
            key={step.id}
            style={{
              display: "grid",
              gridTemplateColumns: "142px minmax(0, 1fr)",
              gap: 24,
              alignItems: "center",
              borderTop: "1px solid var(--line)",
            }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: 20 }}>{step.name}</div>
              <dl
                style={{
                  margin: "8px 0 0",
                  fontFamily: "var(--type-mono)",
                  fontSize: 15,
                  lineHeight: 1.4,
                  color: "var(--muted)",
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                }}>
                <dt>Leading</dt>
                <dd style={{ margin: 0 }}>{step.lineHeight}</dd>
                <dt>Tracking</dt>
                <dd style={{ margin: 0 }}>{step.tracking}</dd>
                <dt>Weight</dt>
                <dd style={{ margin: 0 }}>{step.weight ?? 400}</dd>
              </dl>
            </div>
            <div
              style={{
                fontFamily: "var(--type-display)",
                fontSize: step.size,
                fontWeight: step.weight ?? 400,
                lineHeight: step.lineHeight,
                letterSpacing: step.tracking,
                textTransform: step.transform,
                textWrap: "balance",
                translate: `0px ${-4 * itemPulse(microFrame, index, steps.length) * motionAmount}px`,
              }}>
              {step.sample ?? brand.name}
            </div>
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
  const outline = "inset 0 0 0 1px var(--drawing-line)";
  const chip = (color: string) => (
    <span
      style={{
        display: "inline-block",
        width: 11,
        height: 11,
        marginInlineEnd: 6,
        borderRadius: "50%",
        background: color,
        boxShadow: outline,
      }}
    />
  );
  // Phosphor check-circle-fill and x-bold, as in the Brandtree exhibit.
  const status = (passes: boolean) => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 256 256"
      fill="currentColor"
      aria-label={passes ? "Meets minimum" : "Below minimum"}>
      <path
        d={
          passes
            ? "M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24m45.66 85.66l-56 56a8 8 0 0 1-11.32 0l-24-24a8 8 0 0 1 11.32-11.32L112 148.69l50.34-50.35a8 8 0 0 1 11.32 11.32"
            : "M208.49 191.51a12 12 0 0 1-17 17L128 145l-63.51 63.49a12 12 0 0 1-17-17L111 128L47.51 64.49a12 12 0 0 1 17-17L128 111l63.51-63.52a12 12 0 0 1 17 17L145 128Z"
        }
      />
    </svg>
  );
  return (
    <CardContent title="05 / Contrast matrix">
      <div
        data-exhibit-motion="contrast-matrix"
        style={{
          fontFamily: "var(--type-text)",
          fontSize: 16,
          lineHeight: "20px",
        }}>
        <table
          style={{
            width: "100%",
            borderSpacing: 0,
            tableLayout: "fixed",
            textAlign: "center",
          }}>
          <thead>
            <tr>
              <td style={{ width: 124 }} />
              {colors.map((color) => (
                <th
                  key={color.name}
                  scope="col"
                  style={{ padding: "0 0 6px 12px", fontWeight: 500 }}>
                  {chip(color.color)}On {color.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {brand.contrast.map((row, index) => (
              <tr key={colors[index].name}>
                <th
                  scope="row"
                  style={{ padding: 0, textAlign: "start", fontWeight: 500 }}>
                  {chip(colors[index].color)}
                  {colors[index].name} text
                </th>
                {row.map((cell, column) => {
                  const background = colors[column];
                  const pulse =
                    scanPulse(
                      microFrame,
                      index * colors.length + column,
                      colors.length ** 2,
                      72,
                    ) * motionAmount;
                  return (
                    <td
                      key={background.name}
                      style={{ padding: "0 0 6px 12px" }}>
                      <div
                        style={{
                          position: "relative",
                          display: "grid",
                          placeItems: "center",
                          height: 48,
                          background: background.color,
                          color: background.on,
                          borderRadius: 5,
                          boxShadow: outline,
                        }}>
                        <span
                          style={{
                            position: "absolute",
                            top: 3,
                            insetInlineEnd: 4,
                          }}>
                          {status(cell.passes)}
                        </span>
                        <span
                          style={{
                            fontSize: 30,
                            fontWeight: 500,
                            color: cell.same
                              ? background.on
                              : colors[index].color,
                            transform: `translateY(${-2 * pulse}px) scale(${1 + 0.1 * pulse}) rotate(${cell.same ? -45 : 0}deg)`,
                          }}>
                          {cell.same ? "−" : "Aa"}
                        </span>
                      </div>
                      <div
                        style={{
                          fontFamily: "var(--type-mono)",
                          color: "var(--muted)",
                          opacity: 0.85 + pulse * 0.15,
                        }}>
                        {cell.ratio.toFixed(2)}:1
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            color: "var(--muted)",
            paddingTop: 6,
          }}>
          <span style={{ marginInlineEnd: "auto" }}>Minimum 4.5:1</span>
          {status(true)}
          <span style={{ marginInlineEnd: 12 }}>Meets minimum</span>
          {status(false)}Below minimum
        </div>
      </div>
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
          ["top-colours", ColorScale],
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
        <ColorScale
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
        <TypeScale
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
          ["lower-colours", ColorScale],
          ["bottom-colours", ColorScale],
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
  const trace = traceLoop(microFrame, 12);
  return (
    <CardContent title="03 / Logo clear space">
      <div style={{ flex: 1, display: "grid", placeItems: "center" }}>
        <ClearspaceDiagram
          brand={brand}
          maxHeight={220}
          trace={{ ...trace, opacity: trace.opacity * motionAmount }}
        />
      </div>
    </CardContent>
  );
}

function TypeSpecimen({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  const weight = 500;
  const weightName = brand.typography.weights.find(
    (entry) => entry.weight === weight && !entry.italic,
  )?.name;
  const samples = ["Aa", "Rr", "Gg"];
  const cycle = sampleCycle(microFrame, samples.length, 24);
  return (
    <CardContent title="04 / Type specimen">
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 18 }}>
        <div
          data-exhibit-motion="type-specimen"
          style={{
            display: "grid",
            alignItems: "baseline",
            width: 300,
            height: 240,
            flexShrink: 0,
            fontFamily: "var(--type-display)",
            fontSize: 200,
            fontWeight: weight,
            letterSpacing: "normal",
            lineHeight: 1.1,
          }}>
          <span
            aria-hidden
            style={{ gridArea: "1 / 1", position: "relative", height: 0 }}>
            {["1cap", "1ex", "0"].map((bottom) => (
              <span
                key={bottom}
                style={{
                  position: "absolute",
                  insetInline: 0,
                  bottom,
                  borderBottom: "1px solid var(--drawing-line)",
                }}
              />
            ))}
          </span>
          <span
            style={{
              gridArea: "1 / 1",
              opacity: 1 - cycle.blend,
              translate: `0px ${-10 * cycle.blend * motionAmount}px`,
            }}>
            {samples[cycle.current]}
          </span>
          <span
            style={{
              gridArea: "1 / 1",
              opacity: cycle.blend,
              translate: `0px ${10 * (1 - cycle.blend) * motionAmount}px`,
            }}>
            {samples[cycle.next]}
          </span>
        </div>
        <div style={{ minWidth: 0, fontSize: 26, lineHeight: 1.2 }}>
          <div style={{ color: "var(--muted)", fontSize: 16, marginBottom: 6 }}>
            Display
          </div>
          <div style={{ fontWeight: 500, overflowWrap: "anywhere" }}>
            {brand.typography.displayName}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 8,
              fontSize: 18,
            }}>
            {weightName}
            <span
              style={{
                background: "var(--soft)",
                borderRadius: 4,
                padding: "2px 6px",
                fontSize: 16,
              }}>
              {weight}
            </span>
          </div>
        </div>
      </div>
    </CardContent>
  );
}

function Brandmark({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  const pulse = itemPulse(microFrame, 0, 1) * motionAmount;
  // The reference grid fits ten cells across the mark plus one on each side.
  const cell = 16;
  const field = 12 * cell;
  return (
    <CardContent title="07 / Brandmark">
      <div
        data-exhibit-motion="brandmark"
        style={{
          flex: 1,
          display: "grid",
          placeItems: "center",
          translate: `0px ${-6 * pulse}px`,
        }}>
        <svg
          aria-hidden="true"
          width={field}
          height={field}
          stroke="var(--ink)"
          style={{ gridArea: "1 / 1", overflow: "visible" }}>
          {Array.from({ length: 13 }, (_, index) => {
            const position = index * cell;
            return (
              <path
                key={index}
                d={`M${position} 0V${field} M0 ${position}H${field}`}
                opacity={index === 6 ? 0.28 + 0.24 * pulse : 0.12}
              />
            );
          })}
        </svg>
        <Img
          src={staticFile(brand.logo.mark)}
          alt={`${brand.name} brandmark`}
          showInTimeline={false}
          style={{
            gridArea: "1 / 1",
            width: 10 * cell,
            height: 10 * cell,
            objectFit: "contain",
          }}
        />
      </div>
    </CardContent>
  );
}

function ColorScale({ brand, microFrame, motionAmount }: AnimatedBrandProps) {
  const families = brand.colorScale;
  const steps = [50, 200, 400, 500, 600, 800, 950];
  return (
    <CardContent title="01 / Colour scale">
      <div
        data-exhibit-motion="colour-studies"
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: `100px repeat(${steps.length}, minmax(0, 1fr))`,
          alignContent: "center",
          alignItems: "center",
          gap: 16,
          fontSize: 20,
        }}>
        <div />
        {steps.map((step) => (
          <div
            key={step}
            style={{
              textAlign: "center",
              color: "var(--muted)",
              fontVariantNumeric: "tabular-nums",
            }}>
            {step}
          </div>
        ))}
        {families.map((family) => (
          <div key={family.name} style={{ display: "contents" }}>
            <span style={{ overflowWrap: "anywhere" }}>{family.name}</span>
            {steps.map((step, index) => {
              return (
                <div
                  key={step}
                  style={{
                    width: "100%",
                    aspectRatio: "1",
                    borderRadius: 8,
                    background: family.shades[step],
                    boxShadow: "inset 0 0 0 1px var(--drawing-line)",
                    translate: `0px ${-4 * itemPulse(microFrame, index, steps.length) * motionAmount}px`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </CardContent>
  );
}
