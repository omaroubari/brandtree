export interface Camera {
  x: number;
  y: number;
  zoom: number;
}
export const defaultCamera: Camera = { x: 32, y: 32, zoom: 1 };
export const storageKey = "brandtree-docs:component-canvas:camera";
export const clampZoom = (zoom: number) => Math.min(3, Math.max(0.025, zoom));
export function validCamera(value: unknown): value is Camera {
  if (!value || typeof value !== "object") return false;
  const v = value as Camera;
  return (
    [v.x, v.y, v.zoom].every(Number.isFinite) &&
    Math.abs(v.x) <= 100000 &&
    Math.abs(v.y) <= 100000 &&
    v.zoom >= 0.025 &&
    v.zoom <= 3
  );
}
export function readCamera(raw: string | null): Camera | undefined {
  if (!raw || raw.length > 512) return;
  try {
    const data = JSON.parse(raw);
    // No older versions exist. Unknown formats never restore positions/history.
    if (data.version === 1 && validCamera(data.camera))
      return { x: data.camera.x, y: data.camera.y, zoom: data.camera.zoom };
  } catch {
    /* Storage is untrusted input. */
  }
}
export function zoomAt(
  camera: Camera,
  factor: number,
  x: number,
  y: number,
): Camera {
  const zoom = clampZoom(camera.zoom * factor);
  const ratio = zoom / camera.zoom;
  return { x: x - (x - camera.x) * ratio, y: y - (y - camera.y) * ratio, zoom };
}
export function fitCamera(
  width: number,
  height: number,
  worldWidth: number,
  worldHeight: number,
): Camera {
  const zoom = clampZoom(
    Math.min((width - 64) / worldWidth, (height - 112) / worldHeight),
  );
  return {
    x: (width - worldWidth * zoom) / 2,
    y: (height - 64 - worldHeight * zoom) / 2,
    zoom,
  };
}
