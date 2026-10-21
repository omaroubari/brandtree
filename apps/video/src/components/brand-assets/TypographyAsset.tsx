import { AssetFrame, assetLabel, type BrandAssetProps } from "./AssetFrame";

export type TypographyAssetProps = BrandAssetProps & {
  text?: string;
  fontSize?: number;
  label?: string;
  labelSize?: number;
};

export function TypographyAsset({
  brand,
  text = "Aa",
  fontSize = 82,
  label = brand.typography.displayName,
  labelSize = 12,
  ...props
}: TypographyAssetProps) {
  return (
    <AssetFrame
      brand={brand}
      width={210}
      height={164}
      padding={18}
      borderRadius={20}
      framed
      {...props}>
      <div style={{ fontSize, lineHeight: 1, letterSpacing: "-.07em" }}>
        {text}
      </div>
      <div style={{ ...assetLabel, fontSize: labelSize, marginTop: 14 }}>
        {label}
      </div>
    </AssetFrame>
  );
}
