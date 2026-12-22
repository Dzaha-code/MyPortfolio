import { telescope } from '../data/portfolio';

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** Linear focal length sweep: 400mm at 0 → 2800mm at 1. */
export function focalLengthAt(progress) {
  const p = clamp01(progress);
  return (
    telescope.focalLengthMinMm +
    p * (telescope.focalLengthMaxMm - telescope.focalLengthMinMm)
  );
}

export function formatFocalLength(progress) {
  return `${Math.round(focalLengthAt(progress) / 10) * 10}mm`;
}

/** f-number N = FL / D. */
export function focalRatioAt(progress) {
  return focalLengthAt(progress) / telescope.apertureMm;
}

export function formatFocalRatio(progress) {
  return `f/${focalRatioAt(progress).toFixed(1)}`;
}

/** True field of view across a 36mm sensor: FOV = 2·atan(w / 2·FL). */
export function fovDegreesAt(progress) {
  const fl = focalLengthAt(progress);
  return (2 * Math.atan(telescope.sensorWidthMm / (2 * fl)) * 180) / Math.PI;
}

export function formatFov(progress) {
  const deg = fovDegreesAt(progress);
  let d = Math.floor(deg);
  let m = Math.round((deg - d) * 60);
  if (m === 60) {
    d += 1;
    m = 0;
  }
  return `${d}° ${String(m).padStart(2, '0')}′`;
}

/** Dawes' limit θ = 116 / D(mm) → 0.58″ for the 200mm aperture. */
export function formatDawes() {
  return `${(telescope.dawesConstant / telescope.apertureMm).toFixed(2)}″`;
}

export function formatAperture() {
  return `Ø ${telescope.apertureMm}mm`;
}

/** Nearest distance label (1, 1.5, 2, 3, 5, 10, ∞) for the current focus. */
export function nearestStop(progress) {
  return telescope.focusStops.reduce((best, stop) =>
    Math.abs(stop.at - progress) < Math.abs(best.at - progress) ? stop : best
  );
}

/** Magnetic snapping: pulls to the next labelled stop and locks hard at ∞. */
export function snapFocus(progress) {
  const p = clamp01(progress);
  if (p >= 0.975) return 1;
  for (const stop of telescope.focusStops) {
    if (stop.at < 1 && Math.abs(p - stop.at) < 0.014) return stop.at;
  }
  return p;
}

/**
 * J2000 target coordinates with tiny pointer/scroll perturbations so the HUD
 * behaves like a live tracking mount (Sgr A*: 17h 45m 40.04s, −29° 00′ 28.1″).
 */
export function formatRaDec(pointerX = 0, pointerY = 0, scroll = 0) {
  const base = telescope.coordinates.target;
  const raSeconds = Math.max(0, Math.min(59.9, base.raS + pointerX * 0.05 + (scroll - 0.5) * 0.04));
  const decSeconds = Math.max(0, Math.min(59.9, base.decS + pointerY * 1.4));
  const decSign = base.decD < 0 ? '−' : '+';
  const decDeg = String(Math.abs(base.decD)).padStart(2, '0');
  const decMin = String(base.decM).padStart(2, '0');
  return {
    ra: `${base.raH}h ${String(base.raM).padStart(2, '0')}m ${raSeconds.toFixed(2)}s`,
    dec: `${decSign}${decDeg}° ${decMin}′ ${decSeconds.toFixed(1)}″`,
  };
}
