import type { CSSProperties } from "react";

export function ContextTooltipInner({
  title,
  status,
  message,
  usage,
  style,
}: {
  title: string;
  status: string;
  message: string;
  usage: number;
  style?: CSSProperties;
}) {
  return (
    <div data-context-tooltip-card style={{ position: "relative", ...style }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}>
        <span style={{ fontSize: 18 }}>{title}</span>
        <span
          data-context-status
          style={{
            fontFamily: "var(--type-mono)",
            fontSize: 12,
            color: "var(--accent)",
          }}>
          {status}
        </span>
      </div>
      <div
        data-context-meter
        data-usage={usage}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(40, 1fr)",
          gap: 3,
          height: 24,
        }}>
        {Array.from({ length: 40 }, (_, index) => (
          <div
            key={index}
            style={{
              borderRadius: 3,
              background: index / 40 < usage ? "var(--accent)" : "var(--soft)",
            }}
          />
        ))}
      </div>
      <div
        style={{
          marginTop: 12,
          fontSize: 15,
          color: "var(--muted)",
        }}>
        {message}
      </div>
      <div
        data-context-tooltip-pointer
        style={{
          position: "absolute",
          left: "50%",
          translate: "-50% 0px",
          bottom: -7,
          width: 12,
          height: 12,
          rotate: "45deg",
          background: "var(--card)",
          borderRight: "1px solid var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      />
    </div>
  );
}
