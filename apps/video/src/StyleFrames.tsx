import { Img, staticFile } from "remotion";
import type { VideoBrand } from "./brand";
import { Canvas, Footer, IdentityCard, Masthead } from "./components";

export function DefineFrame({ brand }: { brand: VideoBrand }) {
  return (
    <Canvas brand={brand} dark>
      <Masthead brand={brand} dark label="02 / DEFINE → PUBLISH" />
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 192,
          fontSize: 90,
          fontWeight: 500,
          letterSpacing: "-.06em",
          lineHeight: 1.05,
        }}>
        Define once.
        <br />
        <span style={{ color: "var(--accent)" }}>Publish beautifully.</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 100,
          top: 458,
          width: 750,
          height: 395,
          border: "1px solid var(--line)",
          borderRadius: 18,
          padding: 32,
          boxSizing: "border-box",
          background: "var(--card)",
        }}>
        <div
          style={{
            fontFamily: "var(--type-mono)",
            fontSize: 17,
            color: "var(--muted)",
            paddingBottom: 26,
            borderBottom: "1px solid var(--line)",
          }}>
          brandtree.config.ts
        </div>
        <pre
          style={{
            fontFamily: "var(--type-mono)",
            fontSize: 25,
            lineHeight: 1.65,
            color: "var(--accent)",
          }}>{`export default defineConfig({\n  brand: {\n    meta: { name: "${brand.name}" },\n    // palette, typography, logos…\n  },\n});`}</pre>
      </div>
      <div
        style={{
          position: "absolute",
          left: 884,
          top: 625,
          fontSize: 46,
          color: "var(--accent)",
        }}>
        →
      </div>
      <div
        style={{
          position: "absolute",
          left: 987,
          top: 205,
          width: 800,
          height: 650,
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 30px 90px var(--surface)",
        }}>
        <div
          style={{
            height: 50,
            borderBottom: "1px solid var(--line)",
            padding: "17px 25px",
            boxSizing: "border-box",
            fontSize: 13,
            fontFamily: "var(--type-mono)",
            color: "var(--muted)",
          }}>
          GUIDELINES / COLOUR
        </div>
        <div style={{ padding: 42 }}>
          <Img src={staticFile(brand.logo.dark)} style={{ width: 146 }} />
          <div style={{ fontSize: 52, marginTop: 46, letterSpacing: "-.05em" }}>
            A consistent identity.
            <br />
            Everywhere.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 44,
              height: 182,
              borderRadius: 10,
              overflow: "hidden",
            }}>
            {brand.swatches.map((s) => (
              <div
                key={s.name}
                style={{
                  background: s.color,
                  color: s.on,
                  flex: 1,
                  padding: 14,
                  display: "flex",
                  alignItems: "flex-end",
                  fontSize: 15,
                }}>
                {s.name}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 24, fontSize: 18, color: "var(--muted)" }}>
            Colour / Typography / Logo / Downloads
          </div>
        </div>
      </div>
      <Footer label="CONFIGURATION + MDX → WEBSITE" />
    </Canvas>
  );
}
export function DetailFrame({ brand }: { brand: VideoBrand }) {
  return (
    <Canvas brand={brand}>
      <Masthead brand={brand} label="03 / THE DETAILS, CONNECTED" />
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 203,
          fontFamily: "var(--type-mono)",
          fontSize: 19,
          color: "var(--muted)",
        }}>
        COLOUR. TYPE. CHARACTER.
      </div>
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 255,
          fontSize: 96,
          fontWeight: 500,
          letterSpacing: "-.06em",
        }}>
        Every detail. In harmony.
      </div>
      <IdentityCard
        brand={brand}
        kind={0}
        style={{ left: 96, top: 438, width: 840, height: 370 }}
      />
      <IdentityCard
        brand={brand}
        kind={1}
        style={{ left: 960, top: 438, width: 420, height: 370, padding: 44 }}
      />
      <IdentityCard
        brand={brand}
        kind={2}
        style={{ left: 1404, top: 438, width: 420, height: 370 }}
      />
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 840,
          fontSize: 23,
          color: "var(--muted)",
        }}>
        One source of truth. A website your whole team can use.
      </div>
      <Footer label="PALETTE / TYPOGRAPHY / LOGO" />
    </Canvas>
  );
}
