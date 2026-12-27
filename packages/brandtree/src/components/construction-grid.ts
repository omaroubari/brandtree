/** A field needs a positive whole number of divisions on each axis. */
export function constructionField(cols = 10, rows = 10) {
  const divisions = (value: number) =>
    Number.isSafeInteger(value) && value > 0 ? value : 10;
  const across = divisions(cols);
  const down = divisions(rows);

  return { across, down, label: `${across} × ${down}` };
}

export const constructionCaption =
  "Reference field only. Use the supplied logo artwork without redrawing or stretching it.";
