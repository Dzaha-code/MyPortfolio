import { useEffect, useRef } from 'react';

/* --------------------------------------------------------------------------
 * BlackHoleModel — optional Three.js GLB layer for the Plate 02 singularity.
 *
 * Lazy-loaded by BlackHoleScene only when a `modelUrl` is supplied and a
 * WebGL context exists. `three` is split into its own async chunk, so the
 * fragment shader renders the hero instantly and stays underneath as the
 * zero-request / lost-context / low-power fallback.
 *
 * Pipeline (all post-processing is monochrome by design):
 *   1. three.js renders the KHR_meshopt-compressed GLB into a linear HDR
 *      multisampled render target (studio environment + cool key light).
 *   2. A single fullscreen pass applies soft emissive bloom, ACES tone
 *      mapping, luminance grading toward cool silver → bone white (a whisper
 *      of warm champagne in the hottest highlights), vignette melt into
 *      #050505 and fine film grain matching the shader layer.
 *   3. Camera presets:
 *        A — Establishing Shot : wide hero framing, 64% X / 50% Y stage
 *        B — Close-up Node 1   : dolly toward the photon ring as the hero scrolls
 *        C — Orbiting Planet 2 : pointer orbit drift around callout nodes
 *      interpolated smoothly from scroll progress + pointer parallax.
 *      Under `prefers-reduced-motion` a single static Establishing frame is
 *      rendered and no animation loop is started.
 *
 * Asset: "Black Hole" by NestaEric — CC-BY-4.0
 *   https://sketchfab.com/3d-models/black-hole-e410da98b1e5445eae2acafaaa53587d
 * ------------------------------------------------------------------------ */

const POST_VERT = `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const POST_FRAG = `
precision highp float;

uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_time;
uniform float u_reveal;
uniform float u_exposure;
uniform float u_bloom;

varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float luma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

// ACES fitted curve (Narkowicz)
vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 px = 1.0 / u_res;
  vec3 lin = texture2D(u_tex, vUv).rgb;

  // Soft anisotropic bloom — 12 taps on two rings, weighted toward emitters.
  vec3 glow = vec3(0.0);
  float gw = 0.0;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 0.5235988 + 0.26;
    float rad = (mod(float(i), 2.0) < 0.5 ? 7.0 : 18.0) * (u_res.y / 900.0);
    vec2 off = vec2(cos(a), sin(a)) * rad * px;
    vec3 s = texture2D(u_tex, vUv + off).rgb;
    float w = smoothstep(0.35, 1.8, luma(s));
    glow += s * w;
    gw += w;
  }
  glow /= max(gw, 1.0);
  lin += glow * u_bloom;

  // Tone map + luminance grade.
  vec3 c = aces(lin * u_exposure);
  float l = luma(c);
  // Gentle S-curve for a filmic toe/shoulder.
  float s = l * l * (3.0 - 2.0 * l);
  l = mix(l, s, 0.2);

  // Palette: cool silver shadows → bone white highlights → 2% champagne glint.
  vec3 silver = vec3(0.845, 0.895, 1.0);
  vec3 bone = vec3(1.0, 0.985, 0.96);
  vec3 champagne = vec3(1.0, 0.94, 0.84);
  vec3 tint = mix(silver, bone, smoothstep(0.18, 0.82, l));
  tint = mix(tint, champagne, smoothstep(0.86, 1.0, l) * 0.5);

  vec3 col = tint * l;
  col = pow(max(col, 0.0), vec3(1.0 / 2.2));

  // Exact page tone (#050505) underneath; scene light is additive.
  vec3 base = vec3(0.0196078);
  col = base + col * u_reveal;

  // Film grain — shared amplitude with the shader layer, kills banding on OLED.
  float g = hash21(gl_FragCoord.xy * 0.71 + floor(u_time * 24.0) * 3.17) - 0.5;
  col += g * 0.022;

  // Circular melt into the page background at the stage rim.
  float d = length(vUv - 0.5) * 2.0;
  col = mix(col, base, smoothstep(0.84, 1.0, d));

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function BlackHoleModel({ url, reduce, onReady, onFail }) {
  const canvasRef = useRef(null);
  const readyRef = useRef(onReady);
  const failRef = useRef(onFail);
  readyRef.current = onReady;
  failRef.current = onFail;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !url) return undefined;

    let disposed = false;
    let cleanup = null;

    (async () => {
      let THREE;
      let GLTFLoader;
      let MeshoptDecoder;
      let RoomEnvironment;
      try {
        [THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js'),
          import('three/addons/libs/meshopt_decoder.module.js'),
          import('three/addons/environments/RoomEnvironment.js'),
        ]);
      } catch {
        if (!disposed) failRef.current?.();
        return;
      }
      if (disposed) return;

      let renderer = null;
      let rt = null;
      let envRT = null;
      let postScene = null;
      let postMat = null;
      let modelScene = null;

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: false,
          alpha: false,
          depth: true,
          stencil: false,
          powerPreference: 'high-performance',
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.NoToneMapping;
        renderer.setClearColor(0x000000, 1);

        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);
        const gltf = await loader.loadAsync(url);
        if (disposed) {
          renderer.dispose();
          return;
        }

        modelScene = new THREE.Scene();

        // Neutral studio reflections so the standard-material rings read as metal.
        const pmrem = new THREE.PMREMGenerator(renderer);
        envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
        pmrem.dispose();
        modelScene.environment = envRT.texture;
        modelScene.environmentIntensity = 0.9;

        const keyLight = new THREE.DirectionalLight(0xdbe6ff, 2.4);
        keyLight.position.set(-2.4, 2.2, 3.2);
        modelScene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0xffffff, 1.1);
        rimLight.position.set(2.8, -1.4, 1.8);
        modelScene.add(rimLight);
        modelScene.add(new THREE.HemisphereLight(0xcdd9ff, 0x060606, 0.5));

        const model = gltf.scene;
        model.updateMatrixWorld(true);

        // Measure the black-hole cluster only (the distant planet must not shrink it).
        const box = new THREE.Box3();
        const tmp = new THREE.Box3();
        model.traverse((o) => {
          if (!o.isMesh) return;
          const mat = o.material;
          if (mat) {
            mat.toneMapped = false;
            mat.envMapIntensity = 0.95;
            if (mat.transparent) mat.depthWrite = false;
            if (mat.name === 'ring' || mat.name === 'ring2' || mat.name === 'Planet') {
              mat.side = THREE.DoubleSide;
            }
            if (mat.name === 'black_hole_center') {
              // The Sketchfab source blends this shadow sphere; make it an opaque,
              // zero-reflectance occluder so the core reads as pitch black (#000)
              // and the far side of the disk is truly swallowed.
              mat.transparent = false;
              mat.opacity = 1;
              mat.depthWrite = true;
              mat.color.setRGB(0, 0, 0);
              mat.roughness = 1;
              mat.metalness = 1;
              mat.envMapIntensity = 0;
            }
            mat.needsUpdate = true;
          }
          // Fully transparent lensing placeholder mesh in the source asset — skip its fill cost.
          if (mat && mat.name === 'black_hole_distortion') o.visible = false;
          if (/planet/i.test(o.name)) return;
          tmp.copy(o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox));
          tmp.applyMatrix4(o.matrixWorld);
          box.union(tmp);
        });

        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const halfMax = Math.max(size.x, size.y, size.z, 1e-4) * 0.5;

        const root = new THREE.Group();
        root.add(model);
        model.position.copy(center).multiplyScalar(-1);
        root.scale.setScalar(1 / halfMax);
        modelScene.add(root);

        // Establishing framing: slightly above the disk plane so the lensed arch reads clearly.
        const FRAMING = {
          elevation: 0.7,
          distance: 2.98,
          fov: 34,
          exposure: 0.84,
          bloom: 0.2,
        };

        const camera = new THREE.PerspectiveCamera(FRAMING.fov, 1, 0.05, 120);
        const target = new THREE.Vector3(0, 0, 0);

        // Fullscreen post pass.
        rt = new THREE.WebGLRenderTarget(1, 1, {
          type: THREE.HalfFloatType,
          samples: 4,
          depthBuffer: true,
          stencilBuffer: false,
        });
        rt.texture.minFilter = THREE.LinearFilter;
        rt.texture.magFilter = THREE.LinearFilter;

        postScene = new THREE.Scene();
        const postCam = new THREE.Camera();
        const tri = new THREE.BufferGeometry();
        tri.setAttribute(
          'position',
          new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
        );
        postMat = new THREE.ShaderMaterial({
          vertexShader: POST_VERT,
          fragmentShader: POST_FRAG,
          depthTest: false,
          depthWrite: false,
          toneMapped: false,
          uniforms: {
            u_tex: { value: rt.texture },
            u_res: { value: new THREE.Vector2(1, 1) },
            u_time: { value: 0 },
            u_reveal: { value: 0 },
            u_exposure: { value: FRAMING.exposure },
            u_bloom: { value: FRAMING.bloom },
          },
        });
        postScene.add(new THREE.Mesh(tri, postMat));

        const state = {
          raf: 0,
          visible: true,
          revealStart: 0,
          reveal: reduce ? 1 : 0,
          pointer: { x: 0, y: 0 },
          target: { x: 0, y: 0 },
          scroll: 0,
          w: 1,
          h: 1,
        };

        const applyCamera = () => {
          const scroll = state.scroll;
          // A (wide establishing) → B (closer, lower dolly) as the hero scrolls away.
          const dist = FRAMING.distance - scroll * 0.42;
          const px = state.pointer.x;
          const py = state.pointer.y;
          // C — slow orbital parallax around the ring plane from pointer drift.
          camera.position.set(
            px * 0.34 + scroll * 0.12,
            FRAMING.elevation + py * 0.22 + scroll * 0.16,
            dist - Math.abs(px) * 0.08
          );
          camera.lookAt(target);
        };

        const renderFrame = (time) => {
          applyCamera();
          renderer.setRenderTarget(rt);
          renderer.clear();
          renderer.render(modelScene, camera);
          renderer.setRenderTarget(null);
          postMat.uniforms.u_time.value = time;
          postMat.uniforms.u_reveal.value = state.reveal;
          renderer.render(postScene, postCam);
        };

        const resize = () => {
          const rect = canvas.getBoundingClientRect();
          const cssW = Math.max(1, rect.width);
          const cssH = Math.max(1, rect.height);
          const cap = cssW < 720 ? 1.35 : 1.6;
          const dpr = Math.min(window.devicePixelRatio || 1, cap);
          renderer.setPixelRatio(dpr);
          renderer.setSize(cssW, cssH, false);
          const pw = Math.max(1, Math.round(cssW * dpr));
          const ph = Math.max(1, Math.round(cssH * dpr));
          if (state.w !== pw || state.h !== ph) {
            state.w = pw;
            state.h = ph;
            rt.setSize(pw, ph);
            camera.aspect = cssW / cssH;
            camera.updateProjectionMatrix();
            postMat.uniforms.u_res.value.set(pw, ph);
          }
        };

        const updateScroll = () => {
          const vh = window.innerHeight || 1;
          state.scroll = clamp(window.scrollY / vh, 0, 1);
        };

        resize();
        updateScroll();

        // First frame before announcing readiness (reveal begins at 0 and eases in).
        applyCamera();
        renderer.setRenderTarget(rt);
        renderer.clear();
        renderer.render(modelScene, camera);
        renderer.setRenderTarget(null);
        postMat.uniforms.u_time.value = 0;
        postMat.uniforms.u_reveal.value = reduce ? 1 : 0;
        renderer.render(postScene, postCam);

        let ro = null;
        let io = null;
        let onPointer = null;
        let onResize = null;
        let onLost = null;

        const start = performance.now();
        const loop = (now) => {
          state.raf = window.requestAnimationFrame(loop);
          if (!state.visible || document.hidden) return;
          const t = (now - start) / 1000;
          if (state.reveal < 1) {
            state.reveal = Math.min(1, state.reveal + 0.022);
          }
          state.pointer.x += (state.target.x - state.pointer.x) * 0.045;
          state.pointer.y += (state.target.y - state.pointer.y) * 0.045;
          updateScroll();
          renderFrame(t);
        };

        if (typeof ResizeObserver !== 'undefined') {
          ro = new ResizeObserver(() => {
            resize();
            if (reduce) renderFrame(0);
          });
          ro.observe(canvas);
        }

        if (reduce) {
          // Static Establishing Shot — no loop, re-render only on resize.
          state.reveal = 1;
          resize();
          renderFrame(0);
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
          if (io) io.observe(canvas);

          onPointer = (event) => {
            state.target.x = (event.clientX / window.innerWidth - 0.5) * 2;
            state.target.y = (0.5 - event.clientY / window.innerHeight) * 2;
          };
          onResize = () => resize();
          window.addEventListener('pointermove', onPointer, { passive: true });
          window.addEventListener('resize', onResize);

          state.raf = window.requestAnimationFrame(loop);
        }

        onLost = (event) => {
          event.preventDefault();
          window.cancelAnimationFrame(state.raf);
          if (!disposed) failRef.current?.();
        };
        canvas.addEventListener('webglcontextlost', onLost);

        cleanup = () => {
          window.cancelAnimationFrame(state.raf);
          if (ro) ro.disconnect();
          if (io) io.disconnect();
          if (onPointer) window.removeEventListener('pointermove', onPointer);
          if (onResize) window.removeEventListener('resize', onResize);
          canvas.removeEventListener('webglcontextlost', onLost);
          if (rt) rt.dispose();
          if (envRT) envRT.dispose();
          if (postMat) postMat.dispose();
          if (postScene) {
            postScene.traverse((o) => {
              if (o.geometry) o.geometry.dispose();
            });
          }
          modelScene.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
              const mats = Array.isArray(o.material) ? o.material : [o.material];
              mats.forEach((m) => {
                for (const key of Object.keys(m)) {
                  const val = m[key];
                  if (val && val.isTexture) val.dispose();
                }
                m.dispose();
              });
            }
          });
          renderer.dispose();
        };

        readyRef.current?.();
      } catch {
        try {
          if (rt) rt.dispose();
          if (envRT) envRT.dispose();
          if (postMat) postMat.dispose();
          if (renderer) renderer.dispose();
        } catch {
          /* noop */
        }
        if (!disposed) failRef.current?.();
      }
    })();

    return () => {
      disposed = true;
      if (cleanup) cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, reduce]);

  return <canvas ref={canvasRef} className="scene__gl" aria-hidden="true" />;
}
