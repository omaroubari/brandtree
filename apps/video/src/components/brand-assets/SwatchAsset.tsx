import { AssetFrame, type BrandAssetProps } from "./AssetFrame";

export type SwatchAssetProps = BrandAssetProps & { swatchIndex?: number };

export function SwatchAsset({
  brand,
  swatchIndex = 0,
  ...props
}: SwatchAssetProps) {
  const swatch = brand.swatches[swatchIndex];
  return (
    <AssetFrame
      brand={brand}
      width={100}
      height={100}
      borderRadius="50%"
      {...props}>
      <div
        style={{
          width: "100%",
          height: "100%",
          background: swatch?.color ?? "var(--accent)",
        }}
      />
    </AssetFrame>
  );
}
