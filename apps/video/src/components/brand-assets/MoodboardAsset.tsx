import { Img, staticFile } from "remotion";
import { AssetFrame, assetLabel, type BrandAssetProps } from "./AssetFrame";

export type MoodboardAssetProps = BrandAssetProps & {
  images: { path: string; alt: string }[];
};

export function MoodboardAsset({
  brand,
  images,
  ...props
}: MoodboardAssetProps) {
  return (
    <AssetFrame
      brand={brand}
      width={280}
      height={208}
      padding={12}
      borderRadius={20}
      framed
      {...props}>
      <div style={{ ...assetLabel, fontSize: 10, marginBottom: 10 }}>
        IMAGERY / MOODBOARD
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridAutoRows: "1fr",
          gap: 5,
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          borderRadius: 9,
        }}>
        {images.slice(0, 4).map((image) => (
          <Img
            key={image.path}
            src={staticFile(image.path)}
            alt={image.alt}
            style={{
              width: "100%",
              height: "100%",
              minHeight: 0,
              objectFit: "cover",
            }}
          />
        ))}
        {images.length === 0 ? (
          <div
            style={{
              ...assetLabel,
              fontSize: 14,
              gridColumn: "1 / -1",
              alignSelf: "center",
              textAlign: "center",
            }}>
            Image direction
          </div>
        ) : null}
      </div>
    </AssetFrame>
  );
}
