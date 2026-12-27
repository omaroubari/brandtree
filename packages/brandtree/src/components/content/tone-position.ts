/** Match the plotted position, the visible readout, and the Markdown export. */
export function normalizeTonePosition(at: number): number | null {
  return Number.isFinite(at) ? Math.min(100, Math.max(0, at)) : null;
}
