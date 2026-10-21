import { Img, staticFile } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { panel, mono } from "./styles";
export function Guidelines({
  brand,
  share = false,
}: {
  brand: VideoBrand;
  share?: boolean;
}) {
  return (
    <div style={{ ...panel, position: "absolute", inset: 10 }}>
      <div
        style={{
          ...mono,
          padding: "22px 28px",
          borderBottom: "1px solid var(--line)",
          fontSize: 17,
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        }}>
        {share ? brand.url : `${brand.name} / Brand guidelines`}
      </div>
      <div style={{ display: "flex", height: 560 }}>
        <div
          style={{
            width: 165,
            padding: "32px 24px",
            borderRight: "1px solid var(--line)",
            flexShrink: 0,
          }}>
          <Img
            src={staticFile(brand.logo.light)}
            style={{
              width: 145,
              height: 45,
              objectFit: "contain",
              marginBottom: 40,
            }}
          />
          {["Overview", "Colour", "Typography", "Logo", "Downloads"].map(
            (item) => (
              <div
                key={item}
                style={{
                  fontSize: 19,
                  marginBottom: 27,
                  color: item === "Colour" ? "var(--accent)" : "var(--muted)",
                }}>
                {item}
              </div>
            ),
          )}
        </div>
        <div style={{ padding: 32, flex: 1, minWidth: 0 }}>
          <div style={mono}>01 / COLOUR</div>
          <div
            style={{
              fontSize: 54,
              letterSpacing: "-.045em",
              margin: "20px 0 28px",
            }}>
            A shared palette.
          </div>
          <div
            style={{
              display: "flex",
              height: 155,
              borderRadius: 12,
              overflow: "hidden",
            }}>
            {brand.swatches.slice(0, 3).map((s) => (
              <div
                key={s.name}
                style={{
                  background: s.color,
                  color: s.on,
                  flex: 1,
                  padding: 14,
                  display: "flex",
                  alignItems: "flex-end",
                  fontSize: 16,
                }}>
                {s.name}
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: 28,
              paddingTop: 22,
              borderTop: "1px solid var(--line)",
              fontSize: 22,
            }}>
            {share
              ? "Logo assets ↗    Font files ↗"
              : brand.typography.displayName}
          </div>
          <div style={{ ...mono, marginTop: 18 }}>Version {brand.version}</div>
        </div>
      </div>
    </div>
  );
}
