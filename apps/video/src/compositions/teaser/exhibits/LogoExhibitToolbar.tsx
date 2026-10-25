import type { CSSProperties, ReactNode } from "react";

export type LogoExhibitInteraction = {
  toolbarSpace: number;
  hover: number;
  formatHover: number;
  formatOpen: number;
  pngSelected: boolean;
  downloadHover: number;
  downloadPress: number;
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      {children}
    </svg>
  );
}

/** Frame-driven hover controls; no clipboard, network, or download side effects. */
export function LogoExhibitToolbar({
  interaction,
}: {
  interaction: LogoExhibitInteraction;
}) {
  const {
    hover,
    formatHover,
    formatOpen,
    pngSelected,
    downloadHover,
    downloadPress,
  } = interaction;
  const selectedFormat = pngSelected ? "PNG" : "SVG";
  const button: CSSProperties = {
    height: 36,
    padding: "0 9px",
    border: 0,
    borderRadius: 6,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    background: "transparent",
    whiteSpace: "nowrap",
  };
  return (
    <div
      data-logo-toolbar
      role="group"
      aria-label="Logo actions"
      data-format={selectedFormat}
      style={{
        position: "absolute",
        top: -48,
        right: 0,
        zIndex: 2,
        display: "flex",
        alignItems: "center",
        gap: 0,
        color: "color-mix(in srgb, var(--muted) 65%, var(--surface))",
        opacity: hover,
        translate: `0px ${(1 - hover) * 8}px`,
      }}>
      <style>{`
        [data-logo-toolbar] button { color: inherit; }
        [data-logo-toolbar] button:hover,
        [data-logo-toolbar] button[data-hovered="true"] { color: var(--ink); }
        [data-logo-format]::before {
          content: "";
          position: absolute;
          inset: 0 -1px 0 0;
          z-index: -1;
          border-radius: inherit;
          pointer-events: none;
        }
        [data-logo-format]:hover::before,
        [data-logo-format][data-hovered="true"]::before {
          background: color-mix(in srgb, var(--ink) 12%, var(--surface));
        }
      `}</style>
      <div
        style={{
          position: "relative",
          display: "flex",
          borderRadius: 6,
          background: "transparent",
        }}>
        <button
          type="button"
          data-logo-format
          aria-label="Choose logo format"
          data-hovered={formatHover > 0.5 || formatOpen > 0.5}
          aria-expanded={formatOpen > 0.5}
          style={{
            ...button,
            width: 76,
            paddingRight: 8,
            // Paint over the adjacent divider without shifting the action bar.
            position: "relative",
            zIndex: 1,
          }}>
          <span
            data-download-format
            style={{ fontVariantNumeric: "tabular-nums" }}>
            {selectedFormat}
          </span>
          <Icon>
            <path d="m7 10 5 5 5-5" />
          </Icon>
        </button>
        <div
          data-format-menu
          style={{
            position: "absolute",
            left: 0,
            top: 44,
            width: 116,
            padding: 4,
            boxSizing: "border-box",
            border: "1px solid var(--line)",
            borderRadius: 8,
            color: "var(--ink)",
            background: "var(--surface)",
            boxShadow:
              "0 4px 16px color-mix(in srgb, var(--ink) 10%, transparent)",
            opacity: formatOpen,
            translate: `0px ${(1 - formatOpen) * -5}px`,
            pointerEvents: "none",
          }}>
          {["SVG", "PNG", "PDF"].map((format) => (
            <div
              key={format}
              style={{
                height: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 10px",
                borderRadius: 4,
                fontSize: 14,
                background: format === "PNG" ? "var(--soft)" : "transparent",
              }}>
              {format}
              {format === selectedFormat ? (
                <Icon>
                  <path d="m5 12 4 4L19 6" />
                </Icon>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <span
        aria-hidden="true"
        style={{ width: 1, height: 20, background: "var(--line)" }}
      />
      <button
        type="button"
        data-logo-action="view"
        data-format={selectedFormat}
        aria-label={`View ${selectedFormat} logo`}
        style={{ ...button, width: 72 }}>
        <Icon>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </Icon>
        View
      </button>
      <button
        type="button"
        data-logo-action="copy"
        data-format={selectedFormat}
        aria-label={`Copy ${selectedFormat} logo`}
        style={{ ...button, width: 76 }}>
        <Icon>
          <rect x="8" y="8" width="12" height="12" rx="2" />
          <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
        </Icon>
        Copy
      </button>
      <button
        type="button"
        data-logo-action="download"
        data-format={selectedFormat}
        aria-label={`Download ${selectedFormat} logo file`}
        data-hovered={downloadHover > 0.5}
        data-pressed={downloadPress > 0.5}
        style={{
          ...button,
          width: 112,
          scale: 1 - downloadPress * 0.06,
          translate: `0px ${downloadPress}px`,
          background: `color-mix(in srgb, currentColor ${downloadHover * 12 + downloadPress * 10}%, transparent)`,
        }}>
        <Icon>
          <path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4" />
        </Icon>
        Download
      </button>
    </div>
  );
}
