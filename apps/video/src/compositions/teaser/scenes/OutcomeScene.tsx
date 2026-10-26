import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Canvas } from "../../../components/Canvas";

function BrowserWindow({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  const assets = brand.assets.images;
  const cursorX = interpolate(
    frame,
    [54, 80, 102, 120],
    [900, 430, 930, 1255],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const cursorY = interpolate(frame, [54, 80, 102, 120], [310, 460, 115, 115], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clicked = frame >= 120;
  return (
    <div
      style={{
        position: "absolute",
        left: 270,
        top: 128,
        width: 1380,
        height: 780,
        borderRadius: 18,
        overflow: "hidden",
        background: "var(--surface)",
        border: "1px solid var(--line)",
        boxShadow:
          "0 36px 100px color-mix(in srgb, var(--ink) 24%, transparent)",
        opacity: interpolate(frame, [0, 24], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        scale: interpolate(frame, [0, 28, 156, 186], [0.94, 1, 1, 0.68], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transformOrigin: "left center",
        translate: interpolate(frame, [156, 186], ["0px 0px", "0px 100px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}>
      <div
        style={{
          height: 52,
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "var(--soft)",
          borderBottom: "1px solid var(--line)",
          color: "var(--muted)",
          fontSize: 15,
          boxSizing: "border-box",
        }}>
        <div style={{ display: "flex", gap: 7 }} aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <span
              key={key}
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: "var(--muted)",
                opacity: 0.45,
              }}
            />
          ))}
        </div>
        <div
          style={{
            margin: "0 auto",
            width: 540,
            height: 30,
            borderRadius: 7,
            background: "var(--surface)",
            border: "1px solid var(--line)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
          {brand.url}
        </div>
        <span>↗</span>
      </div>
      <div style={{ display: "flex", height: "calc(100% - 52px)" }}>
        <aside
          style={{
            width: 250,
            padding: "28px 22px",
            borderRight: "1px solid var(--line)",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
          }}>
          <Img
            src={staticFile(brand.logo.light)}
            alt={`${brand.name} logo`}
            showInTimeline={false}
            style={{
              width: 164,
              height: 36,
              objectFit: "contain",
              objectPosition: "left center",
            }}
          />
          <div
            style={{
              margin: "34px 0 14px",
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: ".08em",
              textTransform: "uppercase",
              color: "var(--muted)",
            }}>
            Brand guidelines
          </div>
          {[
            ["01", brand.guidelines?.title ?? "The brand"],
            ["02", "Logo & identity"],
            ["03", "Colour"],
            ["04", "Typography"],
            ["05", "Photography"],
            ["06", "Assets"],
          ].map(([number, label], index) => (
            <div
              key={number}
              style={{
                display: "flex",
                gap: 12,
                alignItems: "center",
                padding: "12px 10px",
                borderRadius: 7,
                color: index === 5 ? "var(--ink)" : "var(--muted)",
                background: index === 5 ? "var(--soft)" : "transparent",
                fontSize: 16,
              }}>
              <span
                style={{
                  fontSize: 12,
                  opacity: 0.65,
                  fontVariantNumeric: "tabular-nums",
                }}>
                {number}
              </span>
              {label}
            </div>
          ))}
          <div
            style={{
              marginTop: "auto",
              padding: "14px 12px",
              borderRadius: 8,
              background: "var(--soft)",
              color: "var(--muted)",
              fontSize: 14,
            }}>
            Shared with your team
            <br />
            <b style={{ color: "var(--ink)", fontWeight: 500 }}>
              Available anywhere
            </b>
          </div>
        </aside>
        <main
          style={{
            flex: 1,
            minWidth: 0,
            padding: "32px 38px",
            boxSizing: "border-box",
            overflow: "hidden",
          }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 24,
            }}>
            <div>
              <div
                style={{
                  fontSize: 13,
                  color: "var(--muted)",
                  marginBottom: 8,
                }}>
                {brand.name} / Brand library
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 38,
                  lineHeight: 1.05,
                  letterSpacing: "-.04em",
                  fontWeight: 550,
                }}>
                Everything, in one place.
              </h2>
            </div>
            <div
              style={{
                padding: "12px 19px",
                borderRadius: 8,
                background: "var(--accent)",
                color: "var(--on-accent)",
                fontWeight: 600,
                fontSize: 15,
                boxShadow: clicked
                  ? "0 0 0 4px color-mix(in srgb, var(--accent) 22%, transparent)"
                  : "none",
              }}>
              ↓&nbsp; Download assets
            </div>
          </div>
          <div
            style={{
              padding: "22px 24px",
              borderRadius: 12,
              background: "var(--accent)",
              color: "var(--on-accent)",
              minHeight: 164,
              boxSizing: "border-box",
              display: "flex",
              justifyContent: "space-between",
              overflow: "hidden",
            }}>
            <div style={{ maxWidth: 620 }}>
              <div style={{ fontSize: 13, opacity: 0.78, marginBottom: 14 }}>
                THE BRAND, MADE CLEAR
              </div>
              <div
                style={{
                  fontSize: 34,
                  lineHeight: 1.08,
                  letterSpacing: "-.035em",
                  fontWeight: 550,
                }}>
                {brand.guidelines?.title ?? brand.name}
              </div>
              <p
                style={{
                  fontSize: 15,
                  lineHeight: 1.45,
                  margin: "10px 0 0",
                  opacity: 0.82,
                }}>
                {brand.guidelines?.description ??
                  "A living guide to the ideas, assets and details behind the brand."}
              </p>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                paddingRight: 18,
              }}>
              <Img
                src={staticFile(brand.logo.mark)}
                alt=""
                showInTimeline={false}
                style={{
                  width: 96,
                  height: 96,
                  objectFit: "contain",
                  filter: "brightness(0) invert(1)",
                  opacity: 0.84,
                }}
              />
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              margin: "25px 0 14px",
            }}>
            <h3 style={{ margin: 0, fontSize: 21, fontWeight: 550 }}>
              Ready-to-use assets
            </h3>
            <span style={{ color: "var(--muted)", fontSize: 14 }}>
              {assets.length} files · Brand approved
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 12,
            }}>
            {assets.slice(0, 4).map((asset, index) => (
              <div key={asset.path} style={{ minWidth: 0 }}>
                <div
                  style={{
                    height: 125,
                    borderRadius: 8,
                    border: "1px solid var(--line)",
                    background: "var(--soft)",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}>
                  <Img
                    src={staticFile(asset.path)}
                    alt={asset.alt}
                    showInTimeline={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      opacity: 0.96,
                    }}
                  />
                </div>
                <div
                  style={{
                    marginTop: 9,
                    fontSize: 13,
                    color: "var(--muted)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}>
                  {asset.alt || `Brand image ${index + 1}`}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
      <div
        style={{
          position: "absolute",
          left: cursorX,
          top: cursorY,
          zIndex: 5,
          opacity: interpolate(frame, [44, 54, 160, 170], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: "-2px -2px",
          filter:
            "drop-shadow(0 2px 3px color-mix(in srgb, var(--ink) 45%, transparent))",
        }}>
        <svg
          width="34"
          height="42"
          viewBox="0 0 34 42"
          fill="none"
          aria-hidden="true">
          <path
            d="M3 2.5 29.5 24l-11 .8 6.5 12.3-5.4 2.8-6.7-12.5-6.2 8.2L3 2.5Z"
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          right: 38,
          top: 67,
          padding: "15px 20px",
          borderRadius: 10,
          display: "flex",
          gap: 12,
          alignItems: "center",
          background: "var(--card)",
          border: "1px solid var(--line)",
          boxShadow:
            "0 12px 32px color-mix(in srgb, var(--ink) 14%, transparent)",
          opacity: interpolate(frame, [120, 130, 160, 170], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [120, 132], ["0px 12px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}>
        <span
          style={{
            width: 30,
            height: 30,
            borderRadius: 50,
            display: "grid",
            placeItems: "center",
            background: "var(--accent)",
            color: "var(--on-accent)",
            fontSize: 19,
          }}>
          ✓
        </span>
        <span style={{ fontSize: 16, fontWeight: 550 }}>
          Brand assets downloaded
        </span>
      </div>
    </div>
  );
}

function PhonePreview({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  const image = brand.assets.images[0];
  return (
    <div
      style={{
        position: "absolute",
        left: 1290,
        top: 260,
        width: 270,
        height: 570,
        padding: 10,
        borderRadius: 38,
        background: "var(--ink)",
        boxShadow:
          "0 35px 90px color-mix(in srgb, var(--ink) 30%, transparent)",
        opacity: interpolate(frame, [166, 190], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        scale: interpolate(frame, [166, 196], [0.86, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [166, 196],
          ["0px 100px", "0px 40px"],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        ),
        transformOrigin: "center center",
      }}>
      <div
        style={{
          position: "absolute",
          zIndex: 2,
          top: 13,
          left: "50%",
          translate: "-50% 0px",
          width: 78,
          height: 17,
          borderRadius: 20,
          background: "var(--ink)",
        }}
      />
      <div
        style={{
          height: "100%",
          borderRadius: 29,
          overflow: "hidden",
          background: "var(--surface)",
          color: "var(--ink)",
        }}>
        <div
          style={{
            height: 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 17px",
            fontSize: 11,
            borderBottom: "1px solid var(--line)",
          }}>
          <Img
            src={staticFile(brand.logo.light)}
            alt=""
            showInTimeline={false}
            style={{
              width: 115,
              height: 24,
              objectFit: "contain",
              objectPosition: "left center",
            }}
          />
          <span>☰</span>
        </div>
        <div style={{ padding: 17 }}>
          <div
            style={{ color: "var(--muted)", fontSize: 10, marginBottom: 10 }}>
            BRAND GUIDELINES
          </div>
          <div
            style={{
              fontSize: 27,
              lineHeight: 1.02,
              letterSpacing: "-.04em",
              fontWeight: 600,
            }}>
            {brand.name}
            <br />
            wherever
            <br />
            you are.
          </div>
          <div
            style={{
              marginTop: 14,
              padding: 11,
              borderRadius: 8,
              background: "var(--accent)",
              color: "var(--on-accent)",
              fontSize: 11,
              fontWeight: 600,
              textAlign: "center",
            }}>
            Open brand library&nbsp; ↗
          </div>
          {image ? (
            <Img
              src={staticFile(image.path)}
              alt={image.alt}
              showInTimeline={false}
              style={{
                width: "100%",
                height: 145,
                marginTop: 16,
                borderRadius: 8,
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                height: 145,
                marginTop: 16,
                borderRadius: 8,
                background: "var(--soft)",
              }}
            />
          )}
          <div style={{ marginTop: 17, fontSize: 14, fontWeight: 600 }}>
            A living brand guide
          </div>
          <div
            style={{
              marginTop: 7,
              fontSize: 11,
              lineHeight: 1.5,
              color: "var(--muted)",
            }}>
            {brand.guidelines?.description}
          </div>
          <div style={{ marginTop: 17, display: "flex", gap: 7 }}>
            {brand.swatches.slice(0, 4).map((swatch) => (
              <span
                key={swatch.name}
                style={{
                  width: 31,
                  height: 31,
                  borderRadius: 7,
                  background: swatch.color,
                  border: "1px solid var(--line)",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OutcomeScene({
  presentation,
  handoffBrand,
  destination,
}: {
  presentation: VideoBrand;
  handoffBrand: VideoBrand;
  destination: string;
}) {
  const frame = useCurrentFrame();
  const closing = interpolate(frame, [164, 192], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Canvas brand={presentation}>
      <Canvas brand={handoffBrand} transparent>
        <BrowserWindow brand={handoffBrand} />
        <PhonePreview brand={handoffBrand} />
      </Canvas>
      <div
        style={{
          position: "absolute",
          left: 160,
          right: 160,
          top: 72,
          textAlign: "center",
          color: "var(--ink)",
          fontSize: 68,
          lineHeight: 1.03,
          letterSpacing: "-.055em",
          fontWeight: 550,
          opacity: closing,
          translate: interpolate(frame, [164, 192], ["0px 35px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}>
        One link. Your whole brand. Anywhere.
      </div>
      <div
        style={{
          position: "absolute",
          left: 150,
          right: 150,
          bottom: 47,
          textAlign: "center",
          fontSize: 20,
          color: "var(--muted)",
          opacity: closing,
        }}>
        {destination || presentation.url}
      </div>
    </Canvas>
  );
}
