import { AssetFrame, assetLabel, type BrandAssetProps } from "./AssetFrame";

/** A schematic layout specimen, rather than invented brand measurements. */
export function LayoutAsset({ brand, ...props }: BrandAssetProps) {
  return (
    <AssetFrame
      brand={brand}
      width={252}
      height={180}
      padding={18}
      borderRadius={20}
      framed
      {...props}>
      <div style={{ ...assetLabel, fontSize: 10, marginBottom: 14 }}>
        LAYOUT & SPACING
      </div>
      <div
        style={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          border: "1px dashed var(--accent)",
          padding: 12,
        }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            gridTemplateColumns: "repeat(6, 1fr)",
            gap: 6,
            padding: 12,
            opacity: 0.12,
          }}>
          {Array.from({ length: 6 }, (_, column) => (
            <div key={column} style={{ background: "var(--accent)" }} />
          ))}
        </div>
        <div
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            height: "100%",
          }}>
          <div
            style={{
              background: "var(--soft)",
              border: "1px solid var(--line)",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 7,
              justifyContent: "center",
            }}>
            <div
              style={{ background: "var(--ink)", height: 9, width: "80%" }}
            />
            <div style={{ background: "var(--muted)", height: 3 }} />
            <div
              style={{ background: "var(--muted)", height: 3, width: "70%" }}
            />
            <div
              style={{
                background: "var(--accent)",
                height: 13,
                width: "45%",
                marginTop: 5,
              }}
            />
          </div>
        </div>
      </div>
    </AssetFrame>
  );
}
