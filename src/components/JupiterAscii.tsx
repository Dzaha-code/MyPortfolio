import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLenis } from '../context/SmoothScrollContext';

/**
 * JupiterAscii — real-time 3D ASCII Jupiter on a single DPR-scaled canvas.
 *
 * No React DOM spans, no per-frame React state: one requestAnimationFrame
 * loop (paused off-screen by IntersectionObserver) paints glyphs with
 * ctx.fillText. The sampling grid uses the measured advance of 'M' from
 * JetBrains Mono so rows and columns share one step — the projected sphere
 * is mathematically circular, never stretched by the glyph aspect ratio.
 *
 * Surface: tilted sphere (z = sqrt(1 - x² - y²)) with layered sinusoidal
 * latitude belts warped by 2D value noise, an elliptical Great Red Spot
 * around -22° latitude, upper-right Lambertian lighting, Fresnel limb
 * scatter fading into the void, sparse drifting specks and two Galilean
 * moons z-sorted against the disk.
 */

export type JupiterProjection = {
  width: number;
  height: number;
  cx: number;
  cy: number;
  r: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
};

type JupiterAsciiProps = {
  className?: string;
  /** Called with wrapper-local projected coordinates (sphere centre, radius, limb anchors). */
  onProject?: (projection: JupiterProjection) => void;
};

type Speck = {
  angle: number;
  radius: number;
  speed: number;
  phase: number;
  glyph: '.' | ':';
  weight: number;
};

const RAMP = '  .:-=+*#%@';
const TILT = (8.5 * Math.PI) / 180;
const COS_T = Math.cos(-TILT);
const SIN_T = Math.sin(-TILT);
const DEG = Math.PI / 180;

// Directional sun from the upper-right, mostly toward the viewer so the
// full circular limb reads even on the terminator side.
const LX = 0.48;
const LY = -0.36;
const LZ = 0.8;

const GRS_LAT = (-22 * Math.PI) / 180;
const GRS_LON = 0.52;
const STATIC_SPIN = 0.21;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function hash2(x: number, y: number) {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

/** Smooth 2D value noise in [0, 1]. */
function noise2(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm2(x: number, y: number) {
  return (
    noise2(x, y) * 0.62 +
    noise2(x * 2.13 + 7.1, y * 2.13 - 3.7) * 0.26 +
    noise2(x * 4.31 - 2.4, y * 4.31 + 5.9) * 0.12
  );
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wrap an angle difference into [-π, π]. */
function wrapAngle(a: number) {
  let x = a;
  while (x > Math.PI) x -= Math.PI * 2;
  while (x < -Math.PI) x += Math.PI * 2;
  return x;
}

export default function JupiterAscii({ className = '', onProject }: JupiterAsciiProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const projectRef = useRef(onProject);
  projectRef.current = onProject;
  const reduce = useReducedMotion();
  const { subscribe } = useLenis();

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = Boolean(reduce);

    // ---- mutable engine state -------------------------------------------
    let disposed = false;
    let rafId = 0;
    let visible = true;
    let lastFrame = 0;
    let time = reduced ? 0.35 : 0;
    let spin = STATIC_SPIN;
    let spinVel = 0.092; // rad/s continuous planetary spin
    let scrollVelocity = 0;
    let dragInertia = 0;
    let dragging = false;
    let lastPointerX = 0;
    let lastPointerT = 0;
    let hoverX = 0;
    let hoverY = 0;
    let yaw = 0;
    let pitch = 0;

    // geometry (rebuilt on resize)
    let cssW = 0;
    let cssH = 0;
    let cx = 0;
    let cy = 0;
    let radius = 0;
    let step = 8;
    let fontPx = 11;
    let specks: Speck[] = [];

    const buildGrid = () => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(120, Math.round(rect.width));
      cssH = Math.max(120, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Font size is chosen first; the measured advance of 'M' sets the
      // master step. Rows and columns share that exact step → circular disk.
      const compact = cssW < 520;
      // 11px is the sitewide mono floor — the canvas obeys it too.
      fontPx = 11;
      ctx.font = `500 ${fontPx}px "JetBrains Mono", ui-monospace, "SFMono-Regular", Consolas, monospace`;
      const advance = ctx.measureText('M').width || fontPx * 0.6;
      step = advance * (compact ? 1.3 : 1.26);
      if (compact) step = Math.max(step, 8.2);

      // Disk sits left-of-centre so the right-side leader callouts keep their
      // own quiet column without ever crossing the glyphs.
      cx = cssW * (compact ? 0.42 : 0.435);
      cy = cssH * 0.5;
      radius = Math.min(cssW * (compact ? 0.31 : 0.31), cssH * 0.4);

      // Drifting . : specks around the limb — denser on the night side.
      const rand = mulberry32(1313);
      specks = Array.from({ length: compact ? 22 : 34 }, () => {
        const side = rand() < 0.62 ? Math.PI - rand() * 0.9 - 0.45 : rand() * Math.PI * 2;
        return {
          angle: side,
          radius: 1.02 + rand() * 0.5,
          speed: (rand() - 0.5) * 0.14,
          phase: rand() * Math.PI * 2,
          glyph: rand() > 0.42 ? '.' : ':',
          weight: 0.45 + rand() * 0.55,
        };
      });

      if (reduced) drawFrame(0);
    };

    // ---- pointer + drag inertia ------------------------------------------
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragging = true;
      lastPointerX = event.clientX;
      lastPointerT = performance.now();
      dragInertia = 0;
      try {
        wrap.setPointerCapture(event.pointerId);
      } catch {
        /* best effort */
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      hoverX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      hoverY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      if (!dragging) return;
      const now = performance.now();
      const dx = event.clientX - lastPointerX;
      const dt = Math.max(8, now - lastPointerT) / 1000;
      lastPointerX = event.clientX;
      lastPointerT = now;
      spin += dx * 0.0075;
      dragInertia = clamp((dx * 0.0075) / dt, -3.2, 3.2);
      if (!reduced) ensureLoop();
    };

    const endDrag = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        wrap.releasePointerCapture(event.pointerId);
      } catch {
        /* best effort */
      }
    };

    const onPointerLeave = () => {
      hoverX = 0;
      hoverY = 0;
    };

    // ---- renderer ---------------------------------------------------------
    const drawFrame = (t: number) => {
      if (!cssW || !cssH) return;
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.font = `500 ${fontPx}px "JetBrains Mono", ui-monospace, "SFMono-Regular", Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const cosS = Math.cos(spin);
      const sinS = Math.sin(spin);

      // 1) Sparse drifting . : specks around the limb (night side biased).
      for (const s of specks) {
        const a = s.angle + t * s.speed;
        const rr = radius * s.radius * (1 + 0.012 * Math.sin(t * 0.5 + s.phase));
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 0.94;
        if (px < 2 || py < 2 || px > cssW - 2 || py > cssH - 2) continue;
        const tw = 0.5 + 0.5 * Math.sin(t * (0.6 + s.weight * 0.5) + s.phase);
        const alpha = (0.1 + 0.28 * tw) * s.weight;
        ctx.fillStyle = `rgba(242,240,236,${alpha.toFixed(3)})`;
        ctx.fillText(s.glyph, px, py);
      }

      // 2) Sphere glyph lattice — one glyph per cell, sampled at the centre
      // of each cells' parent lattice position so the silhouette stays tight.
      const cols = Math.ceil(cssW / step) + 1;
      const rows = Math.ceil(cssH / step) + 1;
      const originX = cx - (cols * step) / 2 + step / 2;
      const originY = cy - (rows * step) / 2 + step / 2;

      // Sample each glyph cell centre directly against the sphere.
      for (let r = 0; r < rows; r += 1) {
        const py = originY + r * step;
        const sy = (py - cy) / radius;
        if (Math.abs(sy) > 1) continue;
        for (let c = 0; c < cols; c += 1) {
          const px = originX + c * step;
          const sx = (px - cx) / radius;
          const d2 = sx * sx + sy * sy;
          if (d2 > 1) continue;
          const sz = Math.sqrt(1 - d2);

          // View-space normal → planet body coordinates.
          const x1 = sx * cosY + sz * sinY;
          const z1 = -sx * sinY + sz * cosY;
          const y2 = sy * cosP - z1 * sinP;
          const z2 = sy * sinP + z1 * cosP;
          const bx = x1 * COS_T + y2 * SIN_T;
          const by = -x1 * SIN_T + y2 * COS_T;
          const xb = bx * cosS + z2 * sinS;
          const zb = -bx * sinS + z2 * cosS;
          const yb = clamp(by, -1, 1);

          const bodyLon = Math.atan2(xb, zb);
          const bodyLat = Math.asin(yb);

          // Layered zonal bands warped by smooth 2D pseudo-noise.
          const n1 = fbm2(bodyLon * 2.4 + 11.3, bodyLat * 6.8 + 2.1 * Math.sin(bodyLon * 2 + 0.6));
          const n2 = fbm2(bodyLon * 5.6 - 4.1, bodyLat * 15.5 + 3.4);
          const warp = (n1 - 0.5) * 0.115 + (n2 - 0.5) * 0.036;
          const wl = bodyLat + warp;

          const broad = 0.5 + 0.5 * Math.sin(wl * 13.5 + 0.55 * Math.sin(wl * 4.8 + 0.9));
          const fine = 0.5 + 0.5 * Math.sin(wl * 31 + 0.85 * Math.sin(bodyLon * 3.2 + 0.4));
          let band = broad * 0.66 + fine * 0.34;

          // Cream equatorial zone.
          const eq = Math.exp(-Math.pow(bodyLat / 0.21, 2));
          band = mix(band, 0.9 + fine * 0.08, eq * 0.42);

          // Rust belts just off the equator and in the temperate bands.
          const beltA = Math.exp(-Math.pow((Math.abs(bodyLat) - 0.36) / 0.16, 2));
          const beltB = Math.exp(-Math.pow((Math.abs(bodyLat) - 0.74) / 0.13, 2));
          let rust = clamp01(beltA * 0.95 + beltB * 0.5 + Math.max(0, 0.46 - band) * 0.9);
          rust *= smoothstep(1.35, 0.78, Math.abs(bodyLat));

          // Polar darkening.
          const polar = smoothstep(0.98, 1.42, Math.abs(bodyLat));
          band *= 1 - polar * 0.5;
          rust *= 1 - polar * 0.7;

          let albedo = clamp01(0.2 + band * 0.78);
          albedo = mix(albedo, 0.26, polar * 0.55);

          // Great Red Spot — elliptical vortex near -22° latitude.
          const dLat = (bodyLat - GRS_LAT) / 0.1;
          const dLon = wrapAngle(bodyLon - GRS_LON) / 0.23;
          const gd = Math.sqrt(dLon * dLon + dLat * dLat);
          if (gd < 1.15) {
            const grs = smoothstep(1.12, 0.48, gd);
            const swirlAngle = Math.atan2(dLat, dLon);
            const swirl =
              0.5 + 0.5 * Math.sin(gd * 7.2 - swirlAngle * 1.6 + 0.8 + n2 * 2.2);
            albedo = mix(albedo, 0.34 + swirl * 0.42, grs * 0.92);
            rust = Math.max(rust, grs * (0.76 + swirl * 0.24));
          }

          // Lambertian terminator from upper-right + Fresnel limb scatter.
          // The rim keeps a faint trace all the way around the night limb so
          // the projected sphere never loses its circular silhouette.
          const ndl = sx * LX + sy * LY + sz * LZ;
          const lambert = clamp01((ndl + 0.2) / 1.04);
          const day = smoothstep(-0.24, 0.46, ndl);
          const fres = Math.pow(1 - sz, 2.3);
          const rim = fres * (0.34 + 0.66 * smoothstep(-0.7, 0.35, ndl));
          const sl = Math.sqrt(d2);
          const edge = smoothstep(1.0, 0.978, sl);

          let lum = albedo * (0.14 + 0.86 * lambert) * (0.44 + 0.56 * day) + rim * 0.27;
          lum = clamp01(lum * edge);
          if (lum < 0.045) continue;

          const rampIdx = Math.min(RAMP.length - 1, Math.max(1, Math.floor(lum * (RAMP.length - 1) + 0.5)));
          const glyph = RAMP[rampIdx];
          if (!glyph || glyph === ' ') continue;

          // Restrained palette: ash → bone, ochre/terracotta on rust only.
          const shade = clamp01(lum);
          let cr: number;
          let cg: number;
          let cb: number;
          if (shade < 0.5) {
            const u = shade / 0.5;
            cr = mix(38, 94, u);
            cg = mix(36, 90, u);
            cb = mix(33, 85, u);
          } else {
            const u = (shade - 0.5) / 0.5;
            cr = mix(94, 245, u);
            cg = mix(90, 242, u);
            cb = mix(85, 236, u);
          }

          if (rust > 0.015) {
            const rs = clamp01(rust) * (0.42 + 0.58 * day) * 0.9;
            const grsMix = gd < 1.15 ? smoothstep(1.15, 0.5, gd) : 0;
            const rustR = mix(201, 214, grsMix);
            const rustG = mix(142, 132, grsMix);
            const rustB = mix(99, 96, grsMix);
            const brightness = 0.52 + 0.48 * shade;
            cr = mix(cr, rustR * brightness, rs);
            cg = mix(cg, rustG * brightness, rs);
            cb = mix(cb, rustB * brightness, rs);
          }

          const alpha =
            clamp(0.24 + 0.74 * (day * 0.68 + lambert * 0.42 + rim * 0.34), 0.2, 0.96) * edge;
          ctx.fillStyle = `rgba(${cr | 0},${cg | 0},${cb | 0},${alpha.toFixed(3)})`;
          ctx.fillText(glyph, px, py);
        }
      }

      // 3) Two Galilean moons, z-sorted against the disk. Orbits stay inside
      // the canvas so neither moon is clipped during its revolution.
      const moons = [
        { orbit: 1.22, squash: 0.34, phase: 0.7, speed: 0.31, glyph: 'o', tint: '225,190,155' },
        { orbit: 1.36, squash: -0.22, phase: 2.55, speed: 0.22, glyph: 'o', tint: '242,240,236' },
      ];
      for (const m of moons) {
        const a = m.phase + t * m.speed;
        const mx = cx + Math.cos(a) * radius * m.orbit;
        const my = cy + Math.sin(a) * radius * m.orbit * m.squash - radius * 0.06;
        const inFront = Math.sin(a) > 0;
        const inDisk = Math.hypot(mx - cx, (my - cy) / 0.94) < radius * 0.97;
        if (!inFront && inDisk) continue; // hidden behind Jupiter
        if (mx < 4 || my < 4 || mx > cssW - 4 || my > cssH - 4) continue;
        const alpha = inFront ? 0.86 : 0.4;
        ctx.fillStyle = `rgba(${m.tint},${alpha})`;
        ctx.fillText(m.glyph, mx, my);
      }

      // 4) Projected limb anchors for the two footer leader lines.
      if (projectRef.current) {
        const angA = (-56 + Math.sin(t * 0.22) * 3.2) * DEG;
        const angB = (56 + Math.cos(t * 0.19) * 3.2) * DEG;
        projectRef.current({
          width: cssW,
          height: cssH,
          cx,
          cy,
          r: radius,
          ax: cx + Math.cos(angA) * radius * 0.86,
          ay: cy + Math.sin(angA) * radius * 0.86,
          bx: cx + Math.cos(angB) * radius * 0.86,
          by: cy + Math.sin(angB) * radius * 0.86,
        });
      }
    };

    // ---- loop -------------------------------------------------------------
    const frame = (now: number) => {
      rafId = 0;
      if (disposed || !visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000 || 0.016));
      // Cap at ~60fps on high-refresh displays.
      if (now - lastFrame < 14) {
        rafId = window.requestAnimationFrame(frame);
        return;
      }
      lastFrame = now;
      time += dt;

      // Rotation: time + Lenis scroll-velocity boost + drag inertia.
      const boost = clamp(scrollVelocity * 0.0022, -0.22, 0.22);
      if (!dragging) {
        spin += (spinVel + boost + dragInertia) * dt;
        dragInertia *= Math.exp(-dt * 2.4);
        if (Math.abs(dragInertia) < 0.002) dragInertia = 0;
      }

      // Gentle pointer parallax on the view axis.
      const targetYaw = reduced ? 0 : hoverX * 0.14;
      const targetPitch = reduced ? 0 : hoverY * -0.08;
      yaw += (targetYaw - yaw) * Math.min(1, dt * 4.5);
      pitch += (targetPitch - pitch) * Math.min(1, dt * 4.5);

      drawFrame(time);
      rafId = window.requestAnimationFrame(frame);
    };

    const ensureLoop = () => {
      if (disposed || reduced || rafId || !visible) return;
      if (document.hidden) return;
      lastFrame = 0;
      rafId = window.requestAnimationFrame(frame);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // ---- observers + listeners --------------------------------------------
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) ensureLoop();
        else stopLoop();
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );
    io.observe(wrap);

    const ro = new ResizeObserver(() => {
      buildGrid();
      if (!reduced) {
        drawFrame(time);
        ensureLoop();
      }
    });
    ro.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else ensureLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const unsubscribeScroll = subscribe(({ velocity }) => {
      scrollVelocity = velocity || 0;
    });

    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);
    wrap.addEventListener('pointerleave', onPointerLeave);

    // First paint (system fonts may resolve JetBrains Mono a beat later).
    buildGrid();
    drawFrame(time);
    if (!reduced) ensureLoop();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        buildGrid();
        drawFrame(time);
      });
    }

    return () => {
      disposed = true;
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      unsubscribeScroll();
      wrap.removeEventListener('pointerdown', onPointerDown);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerup', endDrag);
      wrap.removeEventListener('pointercancel', endDrag);
      wrap.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [reduce, subscribe]);

  return (
    <div
      ref={wrapRef}
      className={`jupiter-ascii ${className}`.trim()}
      data-component="jupiter-ascii"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="jupiter-ascii__canvas" />
    </div>
  );
}
