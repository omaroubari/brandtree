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
      <div
        style={{
          position: "relative",
          flex: 1,
          minHeight: 0,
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
      </div>
    </AssetFrame>
  );
}
