import type { CSSProperties, ReactNode } from "react";
import type { VideoBrand } from "../brand/types";

export function Canvas({
  brand,
  dark = false,
  transparent = false,
  overflow = "hidden",
  children,
}: {
  brand: VideoBrand;
  dark?: boolean;
  transparent?: boolean;
  overflow?: "hidden" | "visible";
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
    "--type-text": brand.typography.sans,
    "--type-mono": brand.typography.mono,
  } as CSSProperties;
  return (
    <div
      style={{
        ...style,
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: transparent ? "transparent" : "var(--surface)",
        color: "var(--ink)",
        fontFamily: "var(--type-display)",
        overflow,
      }}>
      {children}
    </div>
  );
}
