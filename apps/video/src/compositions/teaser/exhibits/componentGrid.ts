/** Fixed world geometry; CameraRig frames this drawing without resizing its cells. */
export const componentGrid = {
  x: -480,
  y: -660,
  columnWidth: 720,
  rowHeight: 480,
  padding: 72,
  columns: 5,
  rows: 5,
} as const;

export const gridBounds = {
  x: componentGrid.x,
  y: componentGrid.y,
  width: componentGrid.columnWidth * componentGrid.columns,
  height: componentGrid.rowHeight * componentGrid.rows,
};

export const paletteGridBounds = {
  x: componentGrid.x + componentGrid.columnWidth,
  y: componentGrid.y + componentGrid.rowHeight,
  width: componentGrid.columnWidth,
  height: componentGrid.rowHeight,
};

/** Keep the two-column caption cell on the camera's optical center throughout the drift. */
export const gridFocus = {
  x: gridBounds.x + componentGrid.columnWidth * 2,
  y: gridBounds.y + gridBounds.height / 2,
};

/** Fixed scene normalization: the old 0.76× framing now ends at a 0.96× camera. */
export const componentGridScale = 0.76 / 0.96;

/** Convert native drawing coordinates around the unchanged optical center. */
export function gridToScene(point: { x: number; y: number }) {
  return {
    x: 960 + (point.x - 960) * componentGridScale,
    y: 540 + (point.y - 540) * componentGridScale,
  };
}
