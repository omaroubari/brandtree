import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { orbitPose, handoffRail, trainPhase } from "./assetFlight";
import type { VideoBrand } from "../../brand/types";
import type { Beat } from "./timeline";
import { LogoAsset } from "../../components/brand-assets/LogoAsset";
import { MarkAsset } from "../../components/brand-assets/MarkAsset";
import { SwatchAsset } from "../../components/brand-assets/SwatchAsset";
import { TypographyAsset } from "../../components/brand-assets/TypographyAsset";
import { VoiceAsset } from "../../components/brand-assets/VoiceAsset";
import { LayoutAsset } from "../../components/brand-assets/LayoutAsset";
import { ImageAsset } from "../../components/brand-assets/ImageAsset";

export const orbitAssetCount = (brand: VideoBrand) =>
  7 + Math.min(4, brand.assets.images.length);

/** Orbit widgets follow a common rail into the PDF. */
export function AssetOrbit({
  brand,
  beat,
  centerY = 540,
  gather,
  frameOverride,
}: {
  brand: VideoBrand;
  beat: Beat;
  centerY?: number;
  frameOverride?: number;
  gather?: {
    from: number;
    gapFrames: number;
    travelFrames: number;
    x: number;
    y: number;
    scale: number;
  };
}) {
  const currentFrame = useCurrentFrame();
  const frame = frameOverride ?? currentFrame - beat.from;
  const { fps } = useVideoConfig();
  const accentIndex = Math.max(
    0,
    brand.swatches.findIndex((swatch) => swatch.color === brand.light.primary),
  );
  const companionIndex = Math.max(
    0,
    brand.swatches.findIndex((_, index) => index !== accentIndex),
  );
  const imageAssets = brand.assets.images.slice(0, 4).map((image) => ({
    id: `image-${image.path}`,
    width: 190,
    height: "auto",
    content: <ImageAsset image={image} />,
  }));
  const assets = [
    {
      id: "logo",
      width: 260,
      height: 128,
      content: <LogoAsset brand={brand} />,
    },

    ...imageAssets.slice(0, 1),
    {
      id: "typography",
      width: 210,
      height: 164,
      content: <TypographyAsset brand={brand} />,
    },
    {
      id: "accent-swatch",
      width: 100,
      height: 100,
      content: <SwatchAsset brand={brand} swatchIndex={accentIndex} />,
    },
    ...imageAssets.slice(1, 2),
    {
      id: "tone-and-voice",
      width: 270,
      height: 210,
      content: <VoiceAsset brand={brand} text={brand.assets.voice} />,
    },
    {
      id: "brand-mark",
      width: 134,
      height: 134,
      content: <MarkAsset brand={brand} />,
    },
    ...imageAssets.slice(2, 3),
    {
      id: "layout-and-spacing",
      width: 252,
      height: 180,
      content: <LayoutAsset brand={brand} />,
    },
    {
      id: "companion-swatch",
      width: 100,
      height: 100,
      content: <SwatchAsset brand={brand} swatchIndex={companionIndex} />,
    },
    ...imageAssets.slice(3, 4),
  ] as const;
  return (
    <>
      {assets.map((asset, index) => {
        const elapsed = frame - (gather?.from ?? Infinity);
        const gate = orbitPose(
          gather?.from ?? frame,
          fps,
          0,
          assets.length,
          centerY,
        );
        const phase = gather
          ? trainPhase(elapsed, fps, assets.length, gather.gapFrames)
          : 0;
        const speed = gather
          ? (Math.PI * 2) / (assets.length * gather.gapFrames)
          : 1;
        const distanceToGate =
          index === 0
            ? 0
            : ((assets.length - index) / assets.length) * Math.PI * 2;
        const onRail = Boolean(
          gather && elapsed >= 0 && phase >= distanceToGate,
        );
        const start = orbitPose(
          gather && elapsed >= 0 ? gather.from + (phase * fps) / 0.2 : frame,
          fps,
          index,
          assets.length,
          centerY,
        );
        const progress =
          onRail && gather
            ? Math.max(
                0,
                Math.min(
                  1,
                  (phase - distanceToGate) / (speed * gather.travelFrames),
                ),
              )
            : 0;
        const position =
          onRail && gather ? handoffRail(gate, gather, progress) : start;
        const perspectiveScale = onRail ? gate.scale : start.scale;
        const page = interpolate(progress, [0.65, 0.9], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const fade = interpolate(progress, [0.82, 1], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={asset.id}
            data-asset={asset.id}
            data-on-rail={onRail}
            data-rail-progress={progress}
            style={{
              position: "absolute",
              width: asset.width,
              height: asset.height,
              left: position.x,
              top: position.y,
              // Percentage centering follows each photo’s intrinsic height.
              translate: "-50% -50%",
              scale:
                perspectiveScale +
                ((gather?.scale ?? perspectiveScale) - perspectiveScale) *
                  progress,
              rotate: `${Math.sin(progress * Math.PI) * -10}deg`,
              opacity: fade,
              visibility: progress === 1 ? "hidden" : "visible",
              zIndex: Math.round(start.depth + 280),
            }}>
            <div
              data-asset-page
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 600,
                height: 337.5,
                translate: "-50% -50%",
                background: "var(--card)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                opacity: page,
              }}></div>
            <div style={{ position: "relative" }}>{asset.content}</div>
          </div>
        );
      })}
    </>
  );
}
