import type { CSSProperties, ReactNode } from "react";
import type { VideoBrand } from "../../brand/types";
import { Canvas } from "../Canvas";

/** Shared public controls. Number dimensions use pixels; CSS sizes also work. */
export type BrandAssetProps = {
  brand: VideoBrand;
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  rotation?: number;
  padding?: CSSProperties["padding"];
  borderRadius?: CSSProperties["borderRadius"];
  className?: string;
  style?: CSSProperties;
};

/** Supplies brand tokens locally, so assets can be used outside an orbit/Canvas. */
export function AssetFrame({
  brand,
  width = "100%",
  height = "100%",
  rotation = 0,
  padding = 0,
  borderRadius = 0,
  className,
  style,
  framed = false,
  children,
}: BrandAssetProps & { framed?: boolean; children: ReactNode }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width,
        height,
        rotate: `${rotation}deg`,
        ...style,
      }}>
      <Canvas brand={brand}>
        <div
          style={{
            width: "100%",
            height: "100%",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            overflow: "hidden",
            padding,
            borderRadius,
            ...(framed
              ? { border: "1px solid var(--line)", background: "var(--card)" }
              : {}),
          }}>
          {children}
        </div>
      </Canvas>
    </div>
  );
}

export const assetLabel: CSSProperties = {
  fontFamily: "var(--type-mono)",
  color: "var(--muted)",
};
