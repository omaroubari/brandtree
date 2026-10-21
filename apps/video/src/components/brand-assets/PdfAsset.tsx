import { Img, staticFile } from "remotion";
import { AssetFrame, assetLabel, type BrandAssetProps } from "./AssetFrame";

export type PdfAssetProps = BrandAssetProps & {
  title?: string;
  fileName?: string;
  logoHeight?: number;
  swatchCount?: number;
};

export function PdfAsset({
  brand,
  title = "BRAND GUIDELINES",
  fileName = "guidelines.pdf",
  logoHeight = 60,
  swatchCount = 3,
  ...props
}: PdfAssetProps) {
  return (
    <AssetFrame
      brand={brand}
      width={190}
      height={238}
      padding={20}
      borderRadius={20}
      framed
      {...props}>
      <div style={{ ...assetLabel, fontSize: 9 }}>{title}</div>
      <Img
        src={staticFile(brand.logo.light)}
        alt={`${brand.name} logo`}
        style={{
          width: "100%",
          height: logoHeight,
          objectFit: "contain",
          marginTop: 24,
        }}
      />
      <div style={{ display: "flex", height: 40, marginTop: 22 }}>
        {brand.swatches.slice(0, swatchCount).map((color) => (
          <div key={color.name} style={{ flex: 1, background: color.color }} />
        ))}
      </div>
      <div style={{ ...assetLabel, fontSize: 10, marginTop: 16 }}>
        {fileName}
      </div>
    </AssetFrame>
  );
}
