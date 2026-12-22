# Image Manifest — DZANX / Void Orbit

All runtime assets live under `public/assets/` and are referenced with
root-absolute URLs (`/assets/...`). `public/` is copied verbatim into `dist/`.

## Images (`public/assets/images/`)

| File | Used in | Kind | Source | Notes |
| --- | --- | --- | --- | --- |
| `mission-extracurricular.svg` | Projects row 01, case-study drawer 01 | Original vector artwork | Authored for this project | Abstract activity-node diagram for School Extracurricular Website. |
| `mission-studyblog.svg` | Projects row 02, case-study drawer 02 | Original vector artwork | Authored for this project | Abstract editorial wireframe for Study Blog. |
| `mission-portfolio-lab.svg` | Projects row 03, case-study drawer 03 | Original vector artwork | Authored for this project | Abstract interface-frame composition for Personal Web Portfolio v1. |

No stock photography or external image URLs are used. The only third-party
runtime asset is the optional CC-BY-4.0 black-hole model documented below.

### Replacing project previews with real screenshots

1. Save the screenshot as a **new** filename under `public/assets/images/`
   (for example `mission-extracurricular-v2.webp`). Do not overwrite the SVG in
   place — `public/` files are served without content hashes.
2. Update `image` (and `imageAlt`) for that project in `src/data/projects.ts`.
3. Keep a 16:10 crop (recommended 1600×1000) — row media and drawer media both
   use `object-fit: cover` on a 16:10 frame.

## 3D Model (`public/assets/models/black-hole/`)

Optional Three.js layer for Plate 02 (Event Horizon). `BlackHoleScene.jsx`
always renders the self-contained GLSL shader first; when
`heroModelUrl` in `src/data/portfolio.ts` points at a GLB (and the viewport is
≥ 720px without Save-Data / 2G), `BlackHoleModel.jsx` lazy-loads `three`,
decodes the model and fades it in over the shader. Setting `heroModelUrl` to
`null` — or deleting the file — falls back to shader-only with no layout change.

| File | Notes |
| --- | --- |
| `scene.glb` | 5.2 MB, KHR_meshopt-compressed + EXT_texture_webp glTF binary. Geometry simplified ~50%, merged by material, textures converted to monochrome WebP (the renderer grades to monochrome anyway). |
| `license.txt` | Original Sketchfab license note, kept alongside the asset. |

**Credit (CC-BY-4.0, required):** This work is based on
["Black Hole"](https://sketchfab.com/3d-models/black-hole-e410da98b1e5445eae2acafaaa53587d)
by [NestaEric](https://sketchfab.com/Nestaeric),
licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/).
The credit is rendered in the site footer (`.footer__credit`) and kept in
`license.txt`. Do not remove it while the model remains in use.

Source folder: `C:\Users\Dzaha\Downloads\ABDM\Compressed\black_hole`
(`scene.gltf`, `scene.bin`, `textures/`). Rebuild pipeline: convert
`KHR_materials_pbrSpecularGlossiness` → core metallic-roughness, grayscale
textures → WebP, then `gltf-transform optimize --compress meshopt --simplify`
(see the `BlackHoleModel.jsx` header for camera presets and material tuning).

## Fonts (`public/assets/fonts/`)

Self-hosted latin subsets, downloaded from the jsDelivr `@fontsource` CDN and
verified as WOFF2. Two families only — pure Inter Tight + JetBrains Mono, no
editorial serif.

| File | Family / weight | Use |
| --- | --- | --- |
| `inter-tight-latin-wght-normal.woff2` | Inter Tight variable (400–900) | Display headlines, UI, prose, lens hints, whispers, wordmark, stats |
| `jetbrains-mono-latin-400-normal.woff2` | JetBrains Mono 400 | Micro-labels, telemetry, metadata |
| `jetbrains-mono-latin-500-normal.woff2` | JetBrains Mono 500 | Emphasised mono labels, Jupiter canvas glyphs |

Declared with `@font-face` + `font-display: swap` in `src/styles.css`; Inter
Tight and JetBrains Mono 400 are preloaded in `index.html`.

## Root-level public files

| File | Purpose |
| --- | --- |
| `public/favicon.svg` | Monochrome orbit favicon referenced from `index.html`. |

## Known missing assets (honest placeholders, not broken references)

| Asset | Status | What to do |
| --- | --- | --- |
| `public/cv.pdf` | **Not supplied.** The contact section shows a “Request CV ↗” mailto link instead. | Drop the real PDF at `public/cv.pdf`, then set `cv.available = true` in `src/data/content.ts` to switch to a direct download. |
| Project live-demo URLs | **Not supplied.** No link is rendered while `demoUrl` is `null`. | Fill `demoUrl` in `src/data/projects.ts`; “Live Demo ↗” appears automatically in the row and case-study drawer. |
| Project repository URLs | **Not supplied.** No link is rendered while `repoUrl` is `null`; the section footer links to the GitHub profile. | Fill `repoUrl` in `src/data/projects.ts`; “GitHub ↗” appears automatically. |
| Certification credentials | **None earned/listed yet.** The Journey log keeps a single “Certifications — In progress” entry; no empty credential slots are shown. | Update that entry (or add a new one) in `src/data/content.ts` once a credential exists. |
| Open Graph image | **Not supplied.** `og:title` / `og:description` exist; `og:image` is omitted because no public origin exists yet. | After publishing, add an absolute `og:image` URL (1200×630). |
| Avatar / portrait | **Not supplied and not required by the layout.** | Optional; no placeholder portrait is rendered. |
