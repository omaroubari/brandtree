import { staticFile } from "remotion";
import type { VideoBrand } from "../../../brand/types";

export function ColorwayPanel({
  brand,
  way,
  logo,
  compact = false,
}: {
  brand: VideoBrand;
  way: VideoBrand["logo"]["colorways"][number];
  logo: string;
  compact?: boolean;
}) {
  return (
    <>
      <div
        style={{
          display: "grid",
          placeItems: "center",
          border: "1px solid var(--line)",
          background: way.bg,
          color: way.fg,
          borderRadius: compact ? 16 : 24,
        }}>
        <div
          role="img"
          aria-label={`${brand.name} ${way.label ?? way.id}`}
          style={{
            width: "min(76%, 400px)",
            maxHeight: "80%",
            aspectRatio: brand.logo.aspect,
            background: "currentColor",
            mask: `url("${staticFile(logo)}") center / contain no-repeat`,
          }}
        />
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontFamily: "var(--type-text)",
          fontSize: compact ? 15 : 20,
          fontWeight: 500,
        }}>
        {way.label}
        <div style={{ display: "flex", marginInlineStart: "auto", gap: 8 }}>
          {[way.fg, way.bg].map((color, index) => (
            <span
              key={index}
              style={{
                width: compact ? 18 : 24,
                height: compact ? 18 : 24,
                background: color,
                borderRadius: 6,
                boxShadow: "inset 0 0 0 1px var(--line)",
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
