import { AssetFrame, assetLabel, type BrandAssetProps } from "./AssetFrame";

export type VoiceAssetProps = BrandAssetProps & { text: string };

export function VoiceAsset({ brand, text, ...props }: VoiceAssetProps) {
  return (
    <AssetFrame
      brand={brand}
      width={270}
      height={210}
      padding={20}
      borderRadius={20}
      framed
      {...props}>
      <div style={{ ...assetLabel, fontSize: 10 }}>TONE & VOICE</div>
      <div
        style={{
          fontSize: 17,
          lineHeight: 1.35,
          letterSpacing: "-.025em",
          marginTop: 14,
        }}>
        <span style={{ color: "var(--accent)" }}>“</span>
        {text || "How the brand sounds."}
        <span style={{ color: "var(--accent)" }}>”</span>
      </div>
    </AssetFrame>
  );
}
