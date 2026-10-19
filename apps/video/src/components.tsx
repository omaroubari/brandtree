import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import type { VideoBrand } from "./brand";

export function Canvas({
  brand,
  dark = false,
  children,
}: {
  brand: VideoBrand;
  dark?: boolean;
  children: ReactNode;
}) {
  const t = dark ? brand.dark : brand.light;
  const style = {
    "--ink": t.foreground,
    "--surface": t.background,
    "--card": t.card,
    "--muted": t.mutedForeground,
    "--soft": t.muted,
    "--accent": t.primary,
    "--on-accent": t.primaryForeground,
    "--line": t.border,
    "--type-display": brand.typography.sans,
    "--type-mono": brand.typography.mono,
  } as CSSProperties;
  return (
    <AbsoluteFill
      style={{
        ...style,
        background: "var(--surface)",
        color: "var(--ink)",
        fontFamily: "var(--type-display)",
        overflow: "hidden",
      }}>
      {children}
    </AbsoluteFill>
  );
}
export function Masthead({
  brand,
  dark = false,
  label,
}: {
  brand: VideoBrand;
  dark?: boolean;
  label: string;
}) {
  return (
    <>
      <Img
        src={staticFile(dark ? brand.logo.dark : brand.logo.light)}
        style={{
          position: "absolute",
          left: 96,
          top: 66,
          width: 218,
          height: 36,
          objectFit: "contain",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 96,
          top: 74,
          fontFamily: "var(--type-mono)",
          fontSize: 18,
          color: "var(--muted)",
        }}>
        {label}
      </div>
    </>
  );
}
export function Footer({ label }: { label: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        right: 96,
        bottom: 55,
        borderTop: "1px solid var(--line)",
        paddingTop: 24,
        display: "flex",
        justifyContent: "space-between",
        color: "var(--muted)",
        fontFamily: "var(--type-mono)",
        fontSize: 17,
      }}>
      <span>IDENTITY → LIVING GUIDELINES</span>
      <span>{label}</span>
    </div>
  );
}
export function IdentityCard({
  brand,
  kind,
  style,
}: {
  brand: VideoBrand;
  kind: number;
  style?: CSSProperties;
}) {
  const panel: CSSProperties = {
    position: "absolute",
    borderRadius: 18,
    border: "1px solid var(--line)",
    overflow: "hidden",
    background: "var(--card)",
    boxSizing: "border-box",
    ...style,
  };
  if (kind === 0)
    return (
      <div style={panel}>
        <div style={{ display: "flex", height: "100%" }}>
          {brand.swatches.slice(0, 3).map((s) => (
            <div
              key={s.name}
              style={{
                background: s.color,
                color: s.on,
                flex: 1,
                padding: "30px 18px",
                display: "flex",
                alignItems: "flex-end",
                fontSize: 16,
                fontFamily: "var(--type-mono)",
              }}>
              {s.name}
            </div>
          ))}
        </div>
      </div>
    );
  if (kind === 1)
    return (
      <div style={{ ...panel, padding: 32 }}>
        <div
          style={{
            fontSize: 15,
            color: "var(--muted)",
            fontFamily: "var(--type-mono)",
          }}>
          02 / TYPOGRAPHY
        </div>
        <div
          style={{
            fontSize: 112,
            lineHeight: 1.2,
            letterSpacing: "-0.08em",
            marginTop: 4,
          }}>
          Aa
        </div>
        <div style={{ fontSize: 18, color: "var(--muted)" }}>
          {brand.typography.sans} · Regular to Bold
        </div>
      </div>
    );
  if (kind === 2)
    return (
      <div
        style={{
          ...panel,
          background: "var(--soft)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
        <div
          style={{
            position: "absolute",
            inset: 32,
            border: "1px dashed var(--muted)",
            opacity: 0.35,
          }}
        />
        <Img
          src={staticFile(brand.logo.mark)}
          style={{ width: 74, height: 112, objectFit: "contain" }}
        />
      </div>
    );
  return (
    <div
      style={{
        ...panel,
        padding: "24px 30px",
        background: "var(--accent)",
        color: "var(--on-accent)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
      <div
        style={{ fontSize: 15, fontFamily: "var(--type-mono)", opacity: 0.8 }}>
        03 / GUIDELINES
      </div>
      <div style={{ fontSize: 30, letterSpacing: "-0.04em" }}>
        Made to stay in sync. ↗
      </div>
    </div>
  );
}
