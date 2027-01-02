import type { Timeline } from "../timeline";
import { interpolate } from "remotion";
import { driveSearchAt } from "../driveSearch";
import { driveReference as ui } from "./driveReference";
import { PointerCursor } from "./PointerCursor";

export const driveColumns = "minmax(0, 1fr) 140px 72px 28px";

export function DriveFileList({
  frame,
  motion,
  closeUp = false,
}: {
  closeUp?: boolean;
  frame: number;
  motion: Timeline["driveSearchMotion"];
}) {
  const state = driveSearchAt(frame, motion);
  const viewport = Math.min(6, state.entries.length) * 46;
  return (
    <div
      data-drive-file-viewport
      style={{ position: "relative", height: viewport }}>
      <div
        style={{ height: viewport, overflow: "hidden", position: "relative" }}>
        <div
          data-drive-file-list
          data-scroll={state.scroll}
          style={{ translate: `0px ${-state.scroll}px` }}>
          {state.entries.map((entry, index) => (
            <div
              key={entry.id}
              data-drive-entry={entry.id}
              data-selected={state.selected === entry.id}
              style={{
                display: "grid",
                gridTemplateColumns: closeUp
                  ? "1fr 64px 64px 28px"
                  : driveColumns,
                height: 46,
                boxSizing: "border-box",
                alignItems: "center",
                borderBottom: `1px solid ${ui.border}`,
                padding: "0 4px",
                fontSize: closeUp ? 29 : 18,
                background:
                  state.selected === entry.id || state.hover === entry.id
                    ? ui.selected
                    : ui.surface,
                opacity: interpolate(
                  frame - state.from,
                  state.from === 0 ? [index * 2, index * 2 + 12] : [0, 6],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                ),
              }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  paddingLeft: 4,
                  minWidth: 0,
                }}>
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill={entry.kind === "folder" ? ui.secondary : "none"}
                  stroke={ui.secondary}
                  strokeWidth="1.5"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}>
                  {entry.kind === "folder" ? (
                    <path
                      d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6Z"
                      stroke="none"
                    />
                  ) : (
                    <path d="M5 2h9l5 5v15H5V2Zm9 0v6h5M8 13h8M8 17h6" />
                  )}
                </svg>
                <span
                  style={{
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}>
                  {entry.name}
                </span>
              </div>
              <span style={{ color: ui.secondary, fontSize: 16 }}>1 Oct</span>
              <span style={{ color: ui.secondary, fontSize: 16 }}>
                {entry.size}
              </span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={ui.ink}
                aria-hidden="true"
                style={{ justifySelf: "end" }}>
                <circle cx="12" cy="5" r="1.6" />
                <circle cx="12" cy="12" r="1.6" />
                <circle cx="12" cy="19" r="1.6" />
              </svg>
            </div>
          ))}
        </div>
        {state.entries.length > 6 ? (
          <div
            style={{
              position: "absolute",
              top: 4,
              bottom: 4,
              right: 0,
              width: 4,
              borderRadius: 4,
              background: ui.background,
            }}>
            <div
              style={{
                width: 4,
                height: 130,
                borderRadius: 4,
                background: ui.outline,
                translate: `0px ${(state.scroll / 276) * 138}px`,
              }}
            />
          </div>
        ) : null}
      </div>
      <div
        data-drive-cursor
        style={{
          position: "absolute",
          left: state.cursor.x,
          top: state.cursor.y,
          opacity: state.cursor.opacity,
          pointerEvents: "none",
        }}>
        {state.cursor.pulse !== null ? (
          <div
            data-drive-click
            style={{
              position: "absolute",
              width: 38,
              height: 38,
              left: -19,
              top: -19,
              borderRadius: "50%",
              border: `2px solid ${ui.selectedInk}`,
              scale: 0.4 + state.cursor.pulse,
              opacity: 1 - state.cursor.pulse,
            }}
          />
        ) : null}
        <PointerCursor
          ink={ui.ink}
          outline={ui.surface}
          pressed={state.cursor.pressed}
        />
      </div>
    </div>
  );
}
