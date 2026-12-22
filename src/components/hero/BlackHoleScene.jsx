import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

// Optional Three.js GLB layer — split into its own async chunk (see BlackHoleModel).
const BlackHoleModel = lazy(() => import('./BlackHoleModel'));

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/* Volumetric monochrome black hole.
   - tilted, anisotropic accretion streaks with Keplerian shear
   - relativistic Doppler beaming (approaching left side burns brighter)
   - razor-sharp photon ring + lensed upper/lower arcs
   - pitch-black shadow with the near disk crossing in front of it
   - void black / obsidian / cool silver / bone white, with a whisper of
     warm champagne confined to the razor inner photon ring (< 2% of pixels)
   - fine film grain; everything freezes to a single frame under u_static */
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform float u_time;
uniform float u_scroll;
uniform vec2 u_pointer;
uniform float u_static;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float amp = 0.5;
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    sum += amp * vnoise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + vec2(11.7, 5.3);
    amp *= 0.5;
  }
  return sum;
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  vec2 res = u_res;
  float mn = min(res.x, res.y);
  vec2 uv = (2.0 * gl_FragCoord.xy - res) / mn;

  float motion = 1.0 - u_static;
  float t = u_time * motion;

  // Void black page tone (#050505) — the canvas melts into the document.
  vec3 base = vec3(0.0196);

  // Mount parallax — pointer drift + gentle scroll travel, frozen when static.
  vec2 par = u_pointer * 0.022 * motion + vec2(0.0, (u_scroll - 0.25) * 0.045 * motion);
  vec2 p = rot2(u_pointer.x * 0.05 * motion + 0.03) * (uv - par);

  // ------------------------------------------------------------------
  // Distant starfield — restrained, cool, two depths
  // ------------------------------------------------------------------
  float stars = 0.0;

  vec2 s1 = (uv + vec2(0.0, (u_scroll - 0.25) * 0.06)) * 7.0 + 2.0;
  vec2 id1 = floor(s1);
  vec2 f1 = fract(s1) - 0.5;
  float h1 = hash21(id1);
  vec2 o1 = (vec2(hash21(id1 + 3.7), hash21(id1 + 9.1)) - 0.5) * 0.55;
  float star1 = smoothstep(0.05, 0.0, length(f1 - o1)) * step(0.92, h1);
  float tw1 = 0.70 + 0.30 * sin(t * (0.4 + h1 * 1.5) + h1 * 40.0);
  stars += star1 * tw1 * (0.22 + 0.6 * hash21(id1 + 5.3)) * 0.62;

  vec2 s2 = (uv + vec2(0.0, (u_scroll - 0.25) * 0.11)) * 15.0 + 7.3;
  vec2 id2 = floor(s2);
  vec2 f2 = fract(s2) - 0.5;
  float h2 = hash21(id2);
  vec2 o2 = (vec2(hash21(id2 + 2.3), hash21(id2 + 6.7)) - 0.5) * 0.5;
  float star2 = smoothstep(0.04, 0.0, length(f2 - o2)) * step(0.945, h2);
  float tw2 = 0.65 + 0.35 * sin(t * (0.8 + h2 * 2.2) + h2 * 31.0);
  stars += star2 * tw2 * 0.34;

  vec3 col = base + vec3(0.78, 0.84, 0.94) * stars;

  // ------------------------------------------------------------------
  // Geometry
  // ------------------------------------------------------------------
  float R = 0.27;                 // apparent shadow radius (photon sphere)
  float r = length(p);
  float th = atan(p.y, p.x);
  float shadow = smoothstep(R * 0.988, R * 1.012, r);

  // Tilted disk basis. q.y < 0 is the near side sweeping in front of the core.
  vec2 q = rot2(-0.21) * p;
  float incl = 0.2 + u_pointer.y * 0.02 * motion;
  vec2 d = vec2(q.x, q.y / incl);
  float rd = length(d);
  float ang = atan(d.y, d.x);
  float nearSide = smoothstep(0.04, -0.07, q.y);

  // Doppler beaming: left side approaches the camera and burns hotter.
  float dopRing = 0.5 + 0.5 * cos(th - 3.14159265);
  float dopDisk = 0.5 + 0.5 * cos(ang - 3.14159265);
  float beaming = mix(0.22, 1.32, pow(max(dopDisk, 0.0), 1.7));

  // ------------------------------------------------------------------
  // Accretion disk — anisotropic streaks, Keplerian shear
  // ------------------------------------------------------------------
  float inner = R * 1.44;
  float outer = R * 4.6;
  float diskMask = smoothstep(inner, inner + R * 0.11, rd) * (1.0 - smoothstep(outer * 0.5, outer, rd));

  float orbitSpeed = pow(inner / max(rd, inner * 0.9), 1.35);
  float swirl = ang + t * 0.11 * orbitSpeed;

  float lane = fbm(vec2(swirl * 1.25 + 1.7, rd * 6.4 - t * 0.025));
  float fine = fbm(vec2(swirl * 3.4 - 4.2, rd * 21.0 - t * 0.045));
  float streak = smoothstep(0.2, 0.88, lane * 0.6 + fine * 0.52);

  float radial = pow(inner / max(rd, inner * 0.85), 2.3);
  float diskI = diskMask * radial * (0.14 + 1.05 * pow(streak, 1.8));

  // Hot inner rim with bright clumps
  float rim = exp(-pow((rd - inner * 1.04) / (R * 0.095), 2.0));
  rim *= smoothstep(0.12, 0.72, streak + 0.22);
  diskI += rim * 0.9;

  // Outer dust thins out
  diskI *= 1.0 - smoothstep(outer * 0.42, outer, rd) * 0.72;
  diskI *= beaming * mix(0.58, 1.0, nearSide);

  vec3 cool = vec3(0.78, 0.85, 0.96);
  vec3 bone = vec3(0.97, 0.965, 0.95);
  vec3 diskCol = mix(cool, bone, clamp(diskI * 0.72, 0.0, 1.0)) * diskI;

  // Far side of the disk is swallowed by the shadow; near side crosses in front.
  float diskVis = max(shadow, nearSide);
  col += diskCol * diskVis;

  // ------------------------------------------------------------------
  // Lensed light — upper/lower arcs + razor photon ring (outside shadow)
  // ------------------------------------------------------------------
  vec3 emissive = vec3(0.0);

  // soft photon haze dissolving into the night
  float halo = exp(-max(r - R, 0.0) * 17.0) * 0.075;
  emissive += vec3(0.74, 0.81, 0.93) * halo;

  // lensed far-side arcs warped over and under the shadow
  float arcTex = 0.5 + 0.5 * fbm(vec2(th * 2.6 + t * 0.04, r * 15.0));
  float arcBeam = mix(0.3, 1.15, pow(max(dopRing, 0.0), 1.5));
  float up = smoothstep(0.0, 0.18, p.y);
  float down = smoothstep(0.0, 0.16, -p.y);

  float topArc = exp(-pow((r - R * 1.17) / (R * 0.034), 2.0)) * up;
  float topArc2 = exp(-pow((r - R * 1.32) / (R * 0.06), 2.0)) * smoothstep(0.08, 0.34, p.y) * 0.42;
  float botArc = exp(-pow((r - R * 1.135) / (R * 0.026), 2.0)) * down * 0.46;
  emissive += bone * (topArc + topArc2 + botArc) * arcTex * arcBeam * 0.92;

  // razor-sharp photon ring — bone white with a whisper of warm champagne
  float ring = exp(-pow((r - R * 1.032) / (R * 0.014), 2.0));
  float ringHalo = exp(-pow((r - R * 1.065) / (R * 0.045), 2.0)) * 0.2;
  float ringBeam = mix(0.5, 1.35, pow(max(dopRing, 0.0), 1.4));
  vec3 ringCol = mix(bone, vec3(1.0, 0.9, 0.77), 0.28);
  emissive += ringCol * ring * ringBeam * 1.25;
  emissive += vec3(0.84, 0.89, 0.97) * ringHalo * ringBeam;

  // everything emissive is extinguished inside the shadow
  col += emissive * shadow;

  // ------------------------------------------------------------------
  // Tone map highlights, add fine film grain, fade edges into the page
  // ------------------------------------------------------------------
  vec3 em = max(col - base, 0.0);
  em = 1.0 - exp(-em * 1.18);
  col = base + em * 0.985;

  float grain = hash21(gl_FragCoord.xy * 0.71 + floor(t * 14.0) * 7.13) - 0.5;
  col += grain * 0.014 * mix(0.22, 1.0, shadow);

  float edge = smoothstep(1.28, 0.52, length(uv));
  col = mix(base, col, edge);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log || 'shader compile failed');
  }
  return shader;
}

/**
 * BlackHoleScene — Plate 02 hero singularity.
 *
 * Renders a self-contained WebGL fragment shader (no 3D engine, zero
 * external requests) with a static monochrome SVG instrument as the fallback
 * for missing/lost WebGL contexts and a frozen single frame for visitors who
 * prefer reduced motion.
 *
 * OPTIONAL 3D MODEL LAYER — `modelUrl`
 * When a GLB URL is supplied (see `heroModelUrl` in portfolio.ts), a second
 * Three.js layer (`BlackHoleModel`, lazy chunk) fades in over this shader once
 * the model is decoded. Camera A (Establishing Shot) → B (Close-up Node 1)
 * → C (Orbiting Planet 2) are interpolated from scroll + pointer inside that
 * layer; reduced motion renders one static Establishing frame. This shader
 * stays underneath as the instant first paint, the zero-model default and the
 * fallback whenever the model fails, WebGL2 is missing or the context is lost.
 */
export default function BlackHoleScene({ modelUrl = null }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();
  const [webgl, setWebgl] = useState(false);
  const [modelWanted, setModelWanted] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);
  const suspendedRef = useRef(false);
  suspendedRef.current = modelReady;

  // Defer the optional model until after first paint so the shader is never blocked.
  // Phones (< 720px) and data-saver / 2G visitors stay on the shader-only path.
  useEffect(() => {
    setModelReady(false);
    setModelFailed(false);
    setModelWanted(false);
    if (!modelUrl || !webgl) return undefined;

    const conn = typeof navigator !== 'undefined' ? navigator.connection : null;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return undefined;
    if (typeof window.matchMedia === 'function' && !window.matchMedia('(min-width: 720px)').matches) {
      return undefined;
    }

    let idleId = null;
    let timerId = null;
    const wake = () => setModelWanted(true);
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(wake, { timeout: 1400 });
    } else {
      timerId = window.setTimeout(wake, 420);
    }
    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [modelUrl, webgl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;

    let gl = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      });
    } catch {
      gl = null;
    }
    if (!gl) {
      setWebgl(false);
      return undefined;
    }

    let program = null;
    let buffer = null;
    let uniforms = null;

    try {
      const vs = createShader(gl, gl.VERTEX_SHADER, VERT);
      const fs = createShader(gl, gl.FRAGMENT_SHADER, FRAG);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'link failed');
      }
      gl.useProgram(program);

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const posLoc = gl.getAttribLocation(program, 'a_pos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      uniforms = {
        res: gl.getUniformLocation(program, 'u_res'),
        time: gl.getUniformLocation(program, 'u_time'),
        scroll: gl.getUniformLocation(program, 'u_scroll'),
        pointer: gl.getUniformLocation(program, 'u_pointer'),
        still: gl.getUniformLocation(program, 'u_static'),
      };
      gl.clearColor(0.0196, 0.0196, 0.0196, 1);
    } catch {
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
      setWebgl(false);
      return undefined;
    }

    const state = {
      raf: 0,
      visible: true,
      pointer: { x: 0, y: 0 },
      target: { x: 0, y: 0 },
      scroll: 0,
      still: Boolean(reduce),
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const updateScroll = () => {
      const vh = window.innerHeight || 1;
      state.scroll = Math.min(1, Math.max(0, window.scrollY / vh));
    };

    const draw = (seconds) => {
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, seconds % 3600);
      gl.uniform1f(uniforms.scroll, state.scroll);
      gl.uniform2f(uniforms.pointer, state.pointer.x, state.pointer.y);
      gl.uniform1f(uniforms.still, state.still ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resize();
            if (state.still) draw(11);
          })
        : null;
    if (ro) ro.observe(wrap);

    resize();
    updateScroll();
    setWebgl(true);

    let io = null;
    let onPointer = null;
    let onLost = null;
    let onResize = null;

    if (state.still) {
      draw(11);
    } else {
      io =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver(
              (entries) => {
                state.visible = Boolean(entries[0] && entries[0].isIntersecting);
              },
              { threshold: 0.02 }
            )
          : null;
      if (io) io.observe(wrap);

      onPointer = (event) => {
        state.target.x = (event.clientX / window.innerWidth - 0.5) * 2;
        state.target.y = (0.5 - event.clientY / window.innerHeight) * 2;
      };
      onResize = () => resize();
      onLost = (event) => {
        event.preventDefault();
        window.cancelAnimationFrame(state.raf);
        setWebgl(false);
      };

      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('resize', onResize);
      canvas.addEventListener('webglcontextlost', onLost);

      const loop = (now) => {
        state.raf = window.requestAnimationFrame(loop);
        if (!state.visible || document.hidden || suspendedRef.current) return;
        state.pointer.x += (state.target.x - state.pointer.x) * 0.04;
        state.pointer.y += (state.target.y - state.pointer.y) * 0.04;
        updateScroll();
        draw((now || 0) / 1000);
      };
      state.raf = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(state.raf);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      if (onPointer) window.removeEventListener('pointermove', onPointer);
      if (onResize) window.removeEventListener('resize', onResize);
      if (onLost) canvas.removeEventListener('webglcontextlost', onLost);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, [reduce]);

  const modelState = !modelUrl
    ? 'none'
    : modelFailed
      ? 'fallback'
      : modelReady
        ? 'ready'
        : modelWanted
          ? 'loading'
          : 'idle';

  return (
    <div
      ref={wrapRef}
      className={`scene ${webgl ? 'is-webgl' : ''} ${modelReady ? 'is-model' : ''}`}
      data-model={modelUrl || undefined}
      data-model-state={modelState}
    >
      <canvas ref={canvasRef} className="scene__canvas" aria-hidden="true" />

      {modelUrl && webgl && modelWanted && !modelFailed ? (
        <Suspense fallback={null}>
          <BlackHoleModel
            url={modelUrl}
            reduce={Boolean(reduce)}
            onReady={() => setModelReady(true)}
            onFail={() => {
              setModelReady(false);
              setModelFailed(true);
            }}
          />
        </Suspense>
      ) : null}

      {/* Static monochrome instrument: visible before WebGL is ready and kept
          permanently when WebGL fails or the GPU context is lost. */}
      <svg
        className="orbit-fallback"
        viewBox="0 0 600 600"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id="bh-haze" cx="50%" cy="50%" r="50%">
            <stop offset="34%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="41%" stopColor="#dfe8f7" stopOpacity="0.18" />
            <stop offset="66%" stopColor="#dfe8f7" stopOpacity="0.035" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bh-disk" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f2f0ec" stopOpacity="0.92" />
            <stop offset="42%" stopColor="#c9d3e4" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f2f0ec" stopOpacity="0.16" />
          </linearGradient>
        </defs>

        <circle cx="300" cy="300" r="290" fill="url(#bh-haze)" />

        {/* tilted, lensed accretion ellipse */}
        <g transform="rotate(-12 300 300)" fill="none">
          <ellipse cx="300" cy="300" rx="292" ry="62" stroke="url(#bh-disk)" strokeWidth="1" strokeDasharray="1 9" opacity="0.5" />
          <ellipse cx="300" cy="300" rx="228" ry="48" stroke="url(#bh-disk)" strokeWidth="1.4" strokeDasharray="2 7" opacity="0.72" />
          <ellipse cx="300" cy="300" rx="168" ry="35" stroke="url(#bh-disk)" strokeWidth="2.6" strokeDasharray="5 5" opacity="0.78" />
          <ellipse cx="300" cy="300" rx="134" ry="27" stroke="#f2f0ec" strokeWidth="1.2" strokeDasharray="1 5" opacity="0.55" />
        </g>

        {/* lensed arcs warped over and under the shadow */}
        <g fill="none" stroke="#f2f0ec">
          <path d="M 203 276 A 104 104 0 0 1 397 276" strokeWidth="2.2" opacity="0.86" />
          <path d="M 184 266 A 124 124 0 0 1 416 266" strokeWidth="1" opacity="0.36" />
          <path d="M 212 320 A 96 96 0 0 0 388 320" strokeWidth="1.2" opacity="0.42" />
        </g>

        {/* razor photon ring + pitch-black shadow (no outline on the core) */}
        <circle cx="300" cy="300" r="86" fill="#050505" />
        <circle cx="300" cy="300" r="89" fill="none" stroke="rgba(242,240,236,0.5)" strokeWidth="1" />
        <circle cx="300" cy="300" r="90.5" fill="none" stroke="#f7f2e8" strokeWidth="1.6" />

        {/* sparse dust */}
        <g fill="#f2f0ec">
          <circle cx="496" cy="318" r="2" opacity="0.85" />
          <circle cx="452" cy="342" r="1.4" opacity="0.55" />
          <circle cx="118" cy="330" r="1.8" opacity="0.75" />
          <circle cx="162" cy="346" r="1.3" opacity="0.55" />
          <circle cx="532" cy="348" r="1.2" opacity="0.45" />
          <circle cx="70" cy="308" r="1.2" opacity="0.45" />
          <circle cx="84" cy="92" r="1.4" opacity="0.55" />
          <circle cx="512" cy="118" r="1.2" opacity="0.45" />
          <circle cx="548" cy="214" r="1.4" opacity="0.5" />
          <circle cx="132" cy="466" r="1.2" opacity="0.42" />
          <circle cx="468" cy="486" r="1.3" opacity="0.46" />
          <circle cx="236" cy="60" r="1.1" opacity="0.42" />
          <circle cx="404" cy="548" r="1.2" opacity="0.38" />
          <circle cx="58" cy="236" r="1.1" opacity="0.38" />
        </g>
      </svg>
    </div>
  );
}
