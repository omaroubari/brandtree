import { composerLayout } from "./composerLayout";
import { PointerCursor } from "./PointerCursor";
import { ContextTooltip } from "./ContextTooltip";

export const attachedContextUsage = 0.94;

/** Tooltip and ring stay anchored together through the focus zoom. */
export function ContextWindowMeter({
  cursorProgress,
  tooltipProgress,
  usage,
}: {
  cursorProgress: number;
  tooltipProgress: number;
  usage: number;
}) {
  return (
    <div
      data-context-control
      style={{
        position: "absolute",
        left: composerLayout.contextX - 12,
        bottom: composerLayout.height - composerLayout.contextY - 12,
        width: 24,
        height: 24,
      }}>
      <div
        data-context-tooltip
        style={{
          position: "absolute",
          left: "50%",
          bottom: 44,
          width: "max-content",
          translate: `-50% ${10 * (1 - tooltipProgress)}px`,
          scale: 0.96 + 0.04 * tooltipProgress,
          transformOrigin: "50% 100%",
          opacity: tooltipProgress,
          visibility: tooltipProgress > 0 ? "visible" : "hidden",
          zIndex: 10,
        }}>
        <ContextTooltip
          name="Context window tooltip"
          hidden={tooltipProgress <= 0}
          title="Context window"
          status={`${Math.round((1 - attachedContextUsage) * 100)}% left`}
          message="Less room for your instructions."
          usage={attachedContextUsage}
          style={{
            width: 380,
            boxSizing: "border-box",
            padding: 18,
            border: "1px solid var(--line)",
            borderRadius: 20,
            backgroundColor: "var(--card)",
            color: "var(--ink)",
            boxShadow: "0 4px 14px color-mix(in srgb, var(--ink) 8%, transparent)",
            translate: "-50px 0px"
          }}
        />
      </div>
      <svg
        data-context-ring
        data-usage={usage}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        style={{ rotate: "-90deg" }}
        aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="var(--soft)"
          strokeWidth="3"
        />
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeDasharray={`${usage * 56.55} 56.55`}
        />
      </svg>
      <div
        data-composer-cursor
        style={{
          position: "absolute",
          left: 172 + (10 - 172) * cursorProgress,
          top: 62 + (11 - 62) * cursorProgress,
          opacity: Math.min(1, cursorProgress * 3),
          visibility: cursorProgress > 0 ? "visible" : "hidden",
          pointerEvents: "none",
          zIndex: 11,
        }}>
        <PointerCursor ink="var(--ink)" outline="var(--card)" />
      </div>
    </div>
  );
}
