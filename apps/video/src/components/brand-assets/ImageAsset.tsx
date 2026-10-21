import { Img, staticFile } from "remotion";
import type { BrandAssetProps } from "./AssetFrame";

export type ImageAssetProps = Pick<
  BrandAssetProps,
  "width" | "rotation" | "borderRadius" | "className" | "style"
> & {
  image: { path: string; alt: string };
};

export function ImageAsset({
  image,
  width = 190,
  rotation = 0,
  borderRadius = 14,
  className,
  style,
}: ImageAssetProps) {
  return (
    <div
      className={className}
      style={{
        width,
        rotate: `${rotation}deg`,
        borderRadius,
        overflow: "hidden",
        ...style,
      }}>
      <Img
        src={staticFile(image.path)}
        alt={image.alt}
        style={{ display: "block", width: "100%", height: "auto" }}
      />
    </div>
  );
}
