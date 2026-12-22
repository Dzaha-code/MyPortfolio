import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

function mulberry32(seed) {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Canvas 2D optical starfield for the calibration gate.
 * Micro stars (<= 620 desktop / 280 mobile) sharpen as focus climbs while the
 * soft foreground bokeh dissolves; a ghost lensing ring appears mid-focus.
 */
export default function LensStarfield({ progress }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const targetRef = useRef(progress);
  const reduce = useReducedMotion();
  targetRef.current = progress;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const mobile = window.innerWidth < 768;
    const rand = mulberry32(20261222);

    const micro = Array.from({ length: mobile ? 280 : 620 }, () => {
      const big = rand() < 0.06;
      return {
        x: rand() * 1.3 - 0.15,
        y: rand() * 1.3 - 0.15,
        r: big ? 1.2 + rand() * 0.7 : 0.35 + rand() * 0.85,
        a: 0.28 + rand() * 0.68,
        tw: rand() * Math.PI * 2,
        sp: 0.25 + rand() * 1.4,
        depth: 0.3 + rand() * 0.9,
      };
    });

    const bokeh = Array.from({ length: mobile ? 30 : 66 }, () => ({
      x: rand() * 1.26 - 0.13,
      y: rand() * 1.26 - 0.13,
      r: 15 + rand() * 28,
      a: 0.06 + rand() * 0.14,
      depth: 0.5 + rand() * 1.1,
      phase: rand() * Math.PI * 2,
    }));

    // Pre-render one soft bokeh sprite and reuse it for every foreground star.
    const sprite = document.createElement('canvas');
    sprite.width = 128;
    sprite.height = 128;
    const sctx = sprite.getContext('2d');
    const grad = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.32, 'rgba(240,243,248,0.55)');
    grad.addColorStop(0.72, 'rgba(225,230,240,0.12)');
    grad.addColorStop(1, 'rgba(225,230,240,0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 128);

    const state = {
      p: targetRef.current,
      raf: 0,
      t0: performance.now(),
      dpr: 1,
      drawn: false,
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      state.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.round(rect.width * state.dpr));
      const h = Math.max(1, Math.round(rect.height * state.dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const draw = (now) => {
      const p = state.p;
      const w = canvas.width;
      const h = canvas.height;
      const base = Math.min(w, h);
      const t = reduce ? 0 : (now - state.t0) / 1000;

      ctx.clearRect(0, 0, w, h);

      // Optical zoom as virtual focal length climbs.
      const zoom = 1 + 0.52 * smooth(0, 1, p);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-w / 2, -h / 2);

      // ---- crisp background micro-stars ----
      const microAlpha = 0.32 + 0.68 * smooth(0, 0.85, p);
      ctx.fillStyle = '#f2f0ec';
      for (let i = 0; i < micro.length; i += 1) {
        const s = micro[i];
        const twinkle = reduce ? 1 : 0.7 + 0.3 * Math.sin(t * s.sp + s.tw);
        ctx.globalAlpha = microAlpha * s.a * twinkle;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r * state.dpr * (0.8 + 0.4 * p), 0, 6.2832);
        ctx.fill();
      }

      // ---- out-of-focus foreground bokeh ----
      const bokehFade = 1 - smooth(0.3, 0.9, p);
      if (bokehFade > 0.015) {
        for (let i = 0; i < bokeh.length; i += 1) {
          const b = bokeh[i];
          const radius =
            b.r * state.dpr * (1.9 - 1.62 * smooth(0, 1, p)) * b.depth;
          const breath = reduce ? 1 : 0.86 + 0.14 * Math.sin(t * 0.35 + b.phase);
          ctx.globalAlpha = Math.max(0, b.a * bokehFade * breath);
          ctx.drawImage(sprite, b.x * w - radius, b.y * h - radius, radius * 2, radius * 2);
        }
      }

      // ---- ghost black hole resolving at the centre ----
      // Kept deliberately small and faint so the title and reticle stay clear.
      const ghost = smooth(0.16, 0.8, p);
      if (ghost > 0.01) {
        const R = base * (0.082 + 0.05 * ghost);
        const lockFade = 1 - 0.5 * smooth(0.72, 1, p);
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.globalAlpha = (0.1 + 0.3 * ghost) * lockFade;
        ctx.strokeStyle = 'rgba(242,240,236,0.92)';
        ctx.shadowColor = 'rgba(242,240,236,0.8)';
        ctx.shadowBlur = (26 - 18 * ghost) * state.dpr;
        ctx.lineWidth = (2.2 - 1.3 * ghost) * state.dpr;

        // tilted accretion blur
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.95, R * 0.46, -0.19, 0, Math.PI * 2);
        ctx.stroke();

        // photon ring
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.stroke();

        // silhouette
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.88 * lockFade;
        ctx.fillStyle = '#050505';
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.97, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      state.raf = window.requestAnimationFrame(loop);
      if (document.hidden) return;
      if (reduce) {
        if (!state.drawn || Math.abs(targetRef.current - state.p) > 0.002) {
          state.p = targetRef.current;
          draw(now);
          state.drawn = true;
        }
        return;
      }
      state.p += (targetRef.current - state.p) * 0.14;
      draw(now);
    };

    resize();
    state.p = targetRef.current;
    draw(performance.now());
    state.drawn = true;

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resize();
            draw(performance.now());
          })
        : null;
    if (observer) observer.observe(wrap);
    window.addEventListener('resize', resize);

    state.raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(state.raf);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [reduce]);

  return (
    <div ref={wrapRef} className="lens__stars" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
