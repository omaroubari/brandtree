import type { VideoBrand } from "../../../brand/types";

export function SwatchDetails({
  swatch,
  size = 1,
}: {
  swatch: VideoBrand["swatches"][number];
  size?: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        height: "100%",
        minWidth: 0,
        overflowWrap: "anywhere",
      }}>
      <div
        style={{
          fontFamily: "var(--type-display)",
          fontSize: 30 * size,
          fontWeight: 500,
          lineHeight: 1.15,
          letterSpacing: "-0.025em",
        }}>
        {swatch.name}
      </div>
      <dl
        style={{
          display: "grid",
          gridTemplateColumns: "max-content minmax(0, 1fr)",
          gap: `${3 * size}px ${8 * size}px`,
          margin: 0,
          fontSize: 17 * size,
          lineHeight: 1.35,
        }}>
        {swatch.specs.map(({ label, value }) => (
          <div key={label} style={{ display: "contents" }}>
            <dt style={{ minWidth: 54 * size, opacity: 0.6 }}>{label}</dt>
            <dd style={{ margin: 0, fontFamily: "var(--type-mono)" }}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
