import { Img, staticFile } from "remotion";
import type { VideoAuthoringSection, VideoBrand } from "../../../brand/types";
import {
  LogoExhibitToolbar,
  type LogoExhibitInteraction,
} from "./LogoExhibitToolbar";

export function AuthoringLogoGraphic({
  brand,
  section,
  interaction,
}: {
  brand: VideoBrand;
  section: VideoAuthoringSection;
  interaction?: LogoExhibitInteraction;
}) {
  switch (section.kind) {
    case "logo":
      return (
        <figure
          data-logo-action-target={interaction ? "true" : undefined}
          style={{
            position: "relative",
            margin: "26px 0 0",
            aspectRatio: section.panel.ratio,
            padding: 36,
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid var(--line)",
            background: section.panel.background,
          }}>
          {interaction ? (
            <LogoExhibitToolbar
              interaction={interaction}
              foreground={
                section.panel.logo === brand.logo.dark
                  ? brand.dark.foreground
                  : brand.light.foreground
              }
            />
          ) : null}
          <Img
            src={staticFile(section.panel.logo)}
            alt={`${brand.name} — ${section.title}`}
            style={{
              width: section.panel.width,
              height: "auto",
              maxHeight: "100%",
              objectFit: "contain",
              display: "block",
            }}
            showInTimeline={false}
          />
        </figure>
      );
    case "clearspace": {
      const logoWidth = 480;
      const logoHeight = logoWidth / brand.logo.aspect;
      const space = logoHeight * brand.logo.clearspace.ratio;
      return (
        <figure
          style={{
            margin: "26px 0 0",
            padding: 28,
            height: 320,
            boxSizing: "border-box",
            border: "1px solid var(--line)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
          }}>
          <div
            style={{
              width: logoWidth + space * 2,
              height: logoHeight + space * 2,
              position: "relative",
              border: "1px dashed var(--accent)",
            }}>
            <div
              style={{
                position: "absolute",
                inset: space,
                border: "1px solid var(--line)",
              }}>
              <Img
                src={staticFile(brand.logo.light)}
                alt={`${brand.name} clear space`}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
                showInTimeline={false}
              />
            </div>
            <span
              style={{
                position: "absolute",
                left: -20,
                top: space / 2 - 10,
                color: "var(--accent)",
                fontSize: 17,
                fontFamily: "var(--type-mono)",
              }}>
              x
            </span>
            <span
              style={{
                position: "absolute",
                left: space / 2 - 4,
                top: -26,
                color: "var(--accent)",
                fontSize: 17,
                fontFamily: "var(--type-mono)",
              }}>
              x
            </span>
          </div>
          <figcaption
            style={{ fontSize: 17, lineHeight: 1.35, color: "var(--muted)" }}>
            x = {brand.logo.clearspace.unit}
          </figcaption>
        </figure>
      );
    }
    case "colorways":
      return (
        <div
          style={{
            marginTop: 26,
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 10,
          }}>
          {section.colorways.map((way) => (
            <figure
              key={way.label}
              style={{
                margin: 0,
                minWidth: 0,
                border: "1px solid var(--line)",
              }}>
              <div
                style={{
                  height: 156,
                  background: way.background,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 20,
                }}>
                <Img
                  src={staticFile(way.logo)}
                  alt={`${brand.name} — ${way.label}`}
                  style={{
                    width: "100%",
                    height: "auto",
                    objectFit: "contain",
                  }}
                  showInTimeline={false}
                />
              </div>
              <figcaption
                style={{
                  padding: "12px 14px",
                  borderTop: "1px solid var(--line)",
                  fontSize: 15,
                  lineHeight: 1.3,
                }}>
                {way.label}
              </figcaption>
            </figure>
          ))}
        </div>
      );
    case "specs":
      return (
        <dl style={{ margin: "26px 0 0", borderTop: "1px solid var(--line)" }}>
          {section.items.map((item) => (
            <div
              key={item.term}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: 24,
                padding: "16px 0",
                borderBottom: "1px solid var(--line)",
                fontSize: 21,
                lineHeight: 1.35,
              }}>
              <dt style={{ color: "var(--muted)" }}>{item.term}</dt>
              <dd style={{ margin: 0, fontWeight: 500 }}>{item.value}</dd>
            </div>
          ))}
        </dl>
      );
  }
}
