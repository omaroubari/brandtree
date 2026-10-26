/**
 * An inner pan is multiplied by the outer zoom. Remap world-space pan progress
 * so the final screen-space translation follows the same curve as the zoom.
 * Use the same positive zoom endpoints and progress curve as the zoom segment.
 */
export function linearScreenSpacePan(
  fromZoom: number,
  toZoom: number,
  progressCurve: (progress: number) => number = (progress) => progress,
) {
  return (time: number) => {
    const progress = progressCurve(time);
    if (progress <= 0 || progress >= 1) return progress;
    const zoom = fromZoom + (toZoom - fromZoom) * progress;
    return (toZoom * progress) / zoom;
  };
}

/** Short smooth launch, steady middle, then a longer soft landing. */
export function launchCruiseSettle(progress: number) {
  if (progress <= 0 || progress >= 1) return progress;
  const launchDuration = 0.12;
  const brakingStart = 0.68;
  const brakingDuration = 1 - brakingStart;
  // Both ramps cover half the distance of an equally long cruise section.
  const cruiseSpeed = 1 / (1 - (launchDuration + brakingDuration) / 2);
  if (progress < launchDuration) {
    const t = progress / launchDuration;
    // Integral of smoothstep(t): starts with zero velocity and acceleration.
    return cruiseSpeed * launchDuration * (t ** 3 - t ** 4 / 2);
  }
  if (progress <= brakingStart) {
    return cruiseSpeed * (progress - launchDuration / 2);
  }
  const t = (progress - brakingStart) / brakingDuration;
  // Integral of 1 - smoothstep(t): eases velocity and acceleration back to zero.
  return (
    cruiseSpeed *
    (brakingStart -
      launchDuration / 2 +
      brakingDuration * (t - t ** 3 + t ** 4 / 2))
  );
}
