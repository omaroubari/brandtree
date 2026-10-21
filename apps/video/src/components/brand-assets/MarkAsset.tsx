import { Img, staticFile } from "remotion";
import { AssetFrame, type BrandAssetProps } from "./AssetFrame";

export type MarkAssetProps = BrandAssetProps;

export function MarkAsset({ brand, ...props }: MarkAssetProps) {
  return (
    <AssetFrame brand={brand} width={134} height={134} {...props}>
      <Img
        src={staticFile(brand.logo.mark)}
        alt={`${brand.name} mark`}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </AssetFrame>
  );
}
