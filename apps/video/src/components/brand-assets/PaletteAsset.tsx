import { AssetFrame, type BrandAssetProps } from "./AssetFrame";

export type PaletteAssetProps = BrandAssetProps & { swatchCount?: number };

export function PaletteAsset({
  brand,
  swatchCount = 4,
  ...props
}: PaletteAssetProps) {
  return (
    <AssetFrame
      brand={brand}
      width={248}
      height={112}
      padding={18}
      borderRadius={20}
      framed
      {...props}>
      <div
        style={{
          display: "flex",
          height: "100%",
          borderRadius: 7,
          overflow: "hidden",
        }}>
        {brand.swatches.slice(0, swatchCount).map((color) => (
          <div key={color.name} style={{ flex: 1, background: color.color }} />
        ))}
      </div>
    </AssetFrame>
  );
}
