import { Img, staticFile } from "remotion";
import { AssetFrame, type BrandAssetProps } from "./AssetFrame";

export type LogoAssetProps = BrandAssetProps & { variant?: "light" | "dark" };

export function LogoAsset({
  brand,
  variant = "light",
  ...props
}: LogoAssetProps) {
  return (
    <AssetFrame
      brand={brand}
      width={260}
      height={128}
      padding={18}
      borderRadius={20}
      framed
      {...props}>
      <Img
        src={staticFile(brand.logo[variant])}
        alt={`${brand.name} logo`}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          padding: 4,
          boxSizing: "border-box",
          borderRadius: 8,
          background:
            variant === "light" ? "var(--card)" : brand.dark.background,
        }}
      />
    </AssetFrame>
  );
}
