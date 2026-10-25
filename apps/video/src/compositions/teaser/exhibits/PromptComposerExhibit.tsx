import type { CSSProperties, ComponentProps } from "react";
import { useVideoConfig } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { PdfCard } from "./PdfCard";

import { composerLayout } from "./composerLayout";
import { attachedContextUsage, ContextWindowMeter } from "./ContextWindowMeter";
export { composerLayout } from "./composerLayout";

/** An illustrative composer and context-budget animation, not a model benchmark. */
export function PromptComposerExhibit({
  frame,
  expansionProgress,
  attachmentProgress,
  attachmentScale,
  typingProgress,
  cursorProgress,
  tooltipProgress,
  brand,
  prompt = "Use these brand guidelines to design the q4 report",
  modelLabel = "GPT 6.1 Sol Medium",
  borderRadius = 32,
}: {
  expansionProgress: number;
  attachmentProgress: number;
  attachmentScale: number;
  typingProgress: number;
  cursorProgress: number;
  tooltipProgress: number;
  frame: number;
  brand: VideoBrand;
  prompt?: string;
  modelLabel?: string;
  borderRadius?: number;
}) {
  const { fps } = useVideoConfig();
  const usage = 0.08 + (attachedContextUsage - 0.08) * attachmentProgress;
  const thumbnail = Math.min(1, attachmentProgress * 2.5);
  const height =
    composerLayout.compactHeight +
    (composerLayout.height - composerLayout.compactHeight) * expansionProgress;
  const textLength = Math.floor(typingProgress * prompt.length);
  const caretVisible =
    typingProgress > 0 &&
    (typingProgress < 1 || Math.floor(frame / (fps * 0.5)) % 2 === 0);
  return (
    <div
      data-prompt-composer
      style={{
        width: composerLayout.width,
        height,
        translate: `0px ${composerLayout.height - height}px`,
        border: "1.5px solid var(--line)",
        borderRadius,
        background: "var(--card)",
        color: "var(--ink)",
        position: "relative",
        boxSizing: "border-box",
      }}>
      <div
        data-attachment-reveal
        style={{
          position: "absolute",
          left: 28,
          top: 24,
          width: 250,
          height: height - composerLayout.compactHeight,
          overflow: attachmentProgress > 0 ? "visible" : "hidden",
        }}>
        <div
          data-composer-attachment
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 250,
            height: 187.5,
            border: "1px solid var(--line)",
            borderRadius: 14,
            overflow: "hidden",
            background: "var(--card)",
            scale: attachmentScale,
            opacity: thumbnail,
            visibility: attachmentProgress > 0 ? "visible" : "hidden",
            transformOrigin: "center center",
            boxSizing: "border-box",
          }}>
          <div
            data-attachment-thumbnail
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "16 / 9",
              overflow: "hidden",
            }}>
            <PdfCard
              brand={brand}
              borderRadius={0}
              style={{
                left: 0,
                top: 0,
                scale: 248 / 600,
                transformOrigin: "top left",
              }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 46,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 14px",
              background: "var(--card)",
              borderTop: "1px solid var(--line)",
              fontSize: 17,
            }}>
            <span
              style={{
                color: "var(--accent)",
                fontFamily: "var(--type-mono)",
                fontSize: 12,
              }}>
              PDF
            </span>
            Brand guidelines.pdf
          </div>
        </div>
      </div>
      <ContextWindowMeter
        usage={usage}
        cursorProgress={cursorProgress}
        tooltipProgress={tooltipProgress}
      />
      <div
        data-composer-prompt
        style={{
          position: "absolute",
          left: 28,
          bottom: 100,
          height: 80,
          lineHeight: 1.4,
          right: 28,
          fontSize: 28,
          letterSpacing: "-.02em",
          color: "var(--ink)",
        }}>
        {textLength > 0 ? (
          prompt.slice(0, textLength)
        ) : (
          <span style={{ color: "var(--muted)" }}>Ask your assistant…</span>
        )}
        <span
          data-composer-caret
          aria-hidden="true"
          style={{
            opacity: caretVisible ? 1 : 0,
            color: "var(--ink)",
          }}>
          │
        </span>
      </div>
      <div
        data-composer-toolbar
        style={{
          position: "absolute",
          bottom: 24,
          height: 46,
          lineHeight: 1,
          left: 28,
          right: 28,
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}>
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true">
          <path d="M12 3v18M3 12h18" />
        </svg>
        <div
          style={{
            marginLeft: "auto",
            height: "100%",
            display: "flex",
            alignItems: "center",
            gap: 14,
            color: "var(--muted)",
            fontSize: 19,
          }}>
          <span
            data-composer-model
            style={{
              color: "var(--ink)",
              display: "flex",
              alignItems: "center",
              height: "100%",
              gap: 6,
            }}>
            <span>
              {modelLabel.endsWith(" Medium") ? (
                <>
                  {modelLabel.slice(0, -"Medium".length)}
                  <span style={{ color: "var(--muted)" }}>Medium</span>
                </>
              ) : (
                modelLabel
              )}
            </span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              style={{ color: "var(--muted)" }}
              aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true">
            <rect x="9" y="2" width="6" height="13" rx="3" />
            <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3" />
          </svg>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: "50%",
              background: "var(--ink)",
              color: "var(--surface)",
              display: "grid",
              placeItems: "center",
              marginLeft: 6,
            }}>
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true">
              <path d="M12 20V4m-7 7 7-7 7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PromptComposerInner({
  style,
  ...props
}: ComponentProps<typeof PromptComposerExhibit> & { style?: CSSProperties }) {
  return (
    <div style={{ position: "relative", width: 1200, height: 420, ...style }}>
      <PromptComposerExhibit {...props} />
    </div>
  );
}
