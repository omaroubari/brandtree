import { ColorwayPanel } from "./ColorwayPanel";
import { ClearspaceDiagram } from "./ClearspaceDiagram";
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
            margin: `${26 + 48 * (interaction?.toolbarSpace ?? 0)}px 0 0`,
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
            <LogoExhibitToolbar interaction={interaction} />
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
    case "clearspace":
      return (
        <div
          style={{
            marginTop: 26,
            height: 320,
            display: "grid",
            placeItems: "center",
          }}>
          <ClearspaceDiagram brand={brand} maxHeight={270} />
        </div>
      );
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
            <div
              key={way.id}
              style={{
                display: "grid",
                gridTemplateRows: "196px 24px",
                gap: 10,
                minWidth: 0,
              }}>
              <ColorwayPanel brand={brand} way={way} logo={way.logo} compact />
            </div>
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
