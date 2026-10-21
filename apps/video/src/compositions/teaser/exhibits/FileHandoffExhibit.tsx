import type { CSSProperties, ReactNode } from "react";
import type { Timeline } from "../timeline";
import { driveFlightPose } from "../driveMotion";
import { driveSearchAt } from "../driveSearch";
import { DriveFileList, driveColumns } from "./DriveFileList";
import { driveReference as ui } from "./driveReference";

function Icon({
  children,
  size = 22,
  fill = "none",
}: {
  children: ReactNode;
  size?: number;
  fill?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}>
      {children}
    </svg>
  );
}

const down = <path d="m7 10 5 5 5-5Z" fill="currentColor" stroke="none" />;
const columns = driveColumns;

/** Compact, native-size Drive layout; its height is determined by its contents. */
export function FileHandoffExhibit({
  motion,
  frame,
  folderName,
  width = 680,
  style,
}: {
  motion: Timeline["driveSearchMotion"];
  frame: number;
  folderName: string;
  width?: number;
  style?: CSSProperties;
}) {
  const search = driveSearchAt(frame, motion);
  return (
    <div
      data-drive-reference
      data-drive-path={search.path.join(" / ")}
      style={{
        width,
        overflow: "hidden",
        borderRadius: 18,
        background: ui.background,
        padding: 8,
        boxSizing: "border-box",
        color: ui.ink,
        fontFamily: "var(--type-display)",
        fontWeight: 400,
        ...style,
      }}>
      <div style={{ background: ui.surface, borderRadius: 14, padding: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: ui.secondary,
            fontSize: 18,
            marginBottom: 8,
          }}>
          <span
            style={{
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              minWidth: 0,
            }}>
            Shared with me
            {search.path.length
              ? ` / ${folderName} / ${search.path.slice(0, -1).join(" / ")}`
              : ""}
          </span>
          <Icon size={16}>
            <path d="m9 6 6 6-6 6" />
          </Icon>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            minHeight: 34,
          }}>
          {search.path.length ? (
            <span
              data-drive-back
              style={{
                display: "flex",
                color: search.hover === "back" ? ui.selectedInk : ui.secondary,
              }}>
              <Icon size={22}>
                <path d="M20 12H4m7-7-7 7 7 7" />
              </Icon>
            </span>
          ) : null}
          <span style={{ fontSize: 24, whiteSpace: "nowrap" }}>
            {search.path.at(-1) ?? folderName}
          </span>
          <Icon size={16}>{down}</Icon>
          <span style={{ color: ui.secondary }}>
            <Icon size={21}>
              <circle cx="9" cy="8" r="3" />
              <path d="M3 19v-2c0-4 12-4 12 0v2H3Zm13-15a3 3 0 0 1 0 6m3 8v-2a4 4 0 0 0-2-3" />
            </Icon>
          </span>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              flexShrink: 0,
              border: `1px solid ${ui.outline}`,
              borderRadius: 22,
              overflow: "hidden",
              height: 32,
            }}>
            <div
              style={{
                background: ui.selected,
                color: ui.selectedInk,
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "5px 8px",
                borderRight: `1px solid ${ui.outline}`,
              }}>
              <Icon size={17}>
                <path d="m4 12 5 5L20 6" />
              </Icon>
              <Icon size={19}>
                <path d="M5 5h14M5 12h14M5 19h14" />
              </Icon>
            </div>
            <div style={{ padding: "5px 12px" }}>
              <Icon size={19}>
                <rect x="4" y="4" width="5" height="5" />
                <rect x="15" y="4" width="5" height="5" />
                <rect x="4" y="15" width="5" height="5" />
                <rect x="15" y="15" width="5" height="5" />
              </Icon>
            </div>
          </div>
          <Icon size={21}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v6m0-10v.1" />
          </Icon>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
            marginTop: 14,
            marginBottom: 14,
          }}>
          <div
            style={{
              borderRadius: 24,
              padding: "8px 12px",
              background: ui.gemini,
              color: ui.geminiInk,
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 16,
            }}>
            <Icon size={18} fill="currentColor">
              <path
                d="M12 1c1 6 5 10 11 11-6 1-10 5-11 11C11 17 7 13 1 12 7 11 11 7 12 1Z"
                stroke="none"
              />
            </Icon>
            Ask Gemini
          </div>
          <div
            style={{
              height: 21,
              borderLeft: `2px solid ${ui.border}`,
              opacity: 0.5,
              margin: "0 2px",
            }}
          />
          {["Type", "People", "Modified", "Source"].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                border: `1px solid ${ui.outline}`,
                borderRadius: 8,
                padding: "7px 10px",
                fontSize: 16,
                color: ui.secondary,
              }}>
              {label}
              <Icon size={12}>{down}</Icon>
            </div>
          ))}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: columns,
            alignItems: "center",
            minHeight: 38,
            borderBottom: `1px solid ${ui.border}`,
            fontSize: 16,
            padding: "0 4px",
          }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            Name
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: ui.selected,
                color: ui.selectedInk,
                display: "grid",
                placeItems: "center",
              }}>
              <Icon size={20}>
                <path d="M12 20V4m-6 6 6-6 6 6" />
              </Icon>
            </span>
          </div>
          <span style={{ color: ui.secondary }}>Date modified</span>
          <span style={{ color: ui.secondary }}>File size</span>
          <span style={{ color: ui.secondary, justifySelf: "end" }}>
            <Icon size={19}>
              <path d="M4 6h16M4 12h10M4 18h4" />
            </Icon>
          </span>
        </div>
        <DriveFileList frame={frame} motion={motion} />
      </div>
    </div>
  );
}

export function DriveFolderInner({
  entranceProgress,
  jumpProgress,
  motion,
  frame,
  brandName,
  folderLabel,
  width,
  style,
}: {
  entranceProgress: number;
  jumpProgress: number;
  motion: Timeline["driveSearchMotion"];
  frame: number;
  brandName: string;
  folderLabel: string;
  width: number;
  style?: CSSProperties;
}) {
  const pose = driveFlightPose(entranceProgress, jumpProgress);
  return (
    <FileHandoffExhibit
      motion={motion}
      frame={frame}
      folderName={`${brandName} ${folderLabel}`}
      width={width}
      style={{ left: pose.x, top: pose.y, scale: pose.scale, ...style }}
    />
  );
}
