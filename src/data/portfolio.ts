/**
 * DZANX — master configuration for the observatory experience.
 *
 * Everything a visitor sees as "instrumentation" lives here: telescope optics,
 * plate titles, hero callouts, calibration copy, HUD labels and section hints.
 * Personal data, links, projects and the EN/ID dictionary are re-exported from
 * content.ts and projects.ts so this file is the single import point.
 */
export * from './content';
export * from './projects';
export type { Lang } from './content';

export const STORAGE = {
  lens: 'dzanx-lens-calibrated',
  lang: 'dzanx-lang',
};

/**
 * Optical model — kept physically consistent so the HUD behaves like a real
 * instrument rather than sci-fi decoration.
 *   Focal ratio  N = FL / D                  (f-number definition)
 *   True FOV     FOV = 2·atan(w / 2·FL)      (w = 36mm full-frame sensor width)
 *   Dawes limit  θ = 116 / D(mm) arcseconds  (D = 200mm -> 0.58″)
 */
export const telescope = {
  apertureMm: 200,
  focalLengthMinMm: 400,
  focalLengthMaxMm: 2800,
  sensorWidthMm: 36,
  dawesConstant: 116,
  rayleighConstant: 138,
  focusStops: [
    { label: '1', at: 0 },
    { label: '1.5', at: 0.1 },
    { label: '2', at: 0.2 },
    { label: '3', at: 0.36 },
    { label: '5', at: 0.52 },
    { label: '10', at: 0.72 },
    { label: '∞', at: 1 },
  ],
  coordinates: {
    bandung: '06°54′S · 107°36′E',
    timezone: 'WIB (UTC+7)',
    // Sagittarius A* (target), J2000 epoch. Offsets are pointer-driven: ±0.06s RA, ±1.4″ Dec.
    target: { raH: 17, raM: 45, raS: 40.04, decD: -29, decM: 0, decS: 28.1 },
  },
  schwarzschild: [
    { k: '1.0 Rₛ', en: 'Event Horizon', id: 'Cakrawala Peristiwa' },
    { k: '1.5 Rₛ', en: 'Photon Sphere', id: 'Sfer Foton' },
    { k: '3.0 Rₛ', en: 'ISCO', id: 'ISCO' },
  ],
};

/**
 * Section plates — numbered sequentially 01 → 07 with zero duplicates.
 * One naming system for menu indices, dock stops, stack readout and footer.
 */
export const plates = [
  { id: 'lens', no: '01', short: { en: 'Lens', id: 'Lensa' } },
  { id: 'home', no: '02', short: { en: 'Home', id: 'Beranda' } },
  { id: 'projects', no: '03', short: { en: 'Projects', id: 'Proyek' } },
  { id: 'about', no: '04', short: { en: 'About', id: 'Tentang' } },
  { id: 'stack', no: '05', short: { en: 'Stack', id: 'Stack' } },
  { id: 'journey', no: '06', short: { en: 'Journey', id: 'Perjalanan' } },
  { id: 'contact', no: '07', short: { en: 'Contact', id: 'Kontak' } },
] as const;

export const heroTitle = {
  en: { lead: 'Fullstack', tail: 'in orbit.' },
  id: { lead: 'Fullstack', tail: 'di orbit.' },
} as const;

/**
 * Optional Three.js black-hole model for Plate 02. Served from /public and
 * lazy-loaded on top of the GLSL shader; set to null to run shader-only.
 * Asset: "Black Hole" by NestaEric (CC-BY-4.0) — see ASSETS.md.
 */
export const heroModelUrl: string | null = '/assets/models/black-hole/scene.glb';

/**
 * Hero callout nodes. x / y are percentages inside the full-bleed hero.
 * They sit on the outer accretion ring; labels stay hidden until hover/focus.
 * `side` decides which way the leader line and frosted card extend.
 */
export const callouts = [
  {
    id: 'A',
    node: 'Node A',
    locus: { en: 'Photon ring', id: 'Cincin foton' },
    x: 51,
    y: 71,
    side: 'right',
    text: {
      en: 'Clean architecture bends complexity into clarity.',
      id: 'Arsitektur yang bersih membelokkan kompleksitas menjadi kejernihan.',
    },
    micro: {
      en: 'PHP · Laravel · React · PostgreSQL',
      id: 'PHP · Laravel · React · PostgreSQL',
    },
  },
  {
    id: 'B',
    node: 'Node B',
    locus: { en: 'Orbiting body', id: 'Benda pengorbit' },
    x: 86,
    y: 26,
    side: 'left',
    text: {
      en: 'Muhammad Dzakwan Hafizh Fadhilah — still holding orbit from Bandung.',
      id: 'Muhammad Dzakwan Hafizh Fadhilah — tetap mengorbit dari Bandung.',
    },
    micro: {
      en: 'SMKN 13 Bandung · Fullstack & UI/UX',
      id: 'SMKN 13 Bandung · Fullstack & UI/UX',
    },
  },
  {
    id: 'C',
    node: 'Node C',
    locus: { en: 'Horizon edge', id: 'Tepi cakrawala' },
    x: 77,
    y: 74,
    side: 'left',
    text: {
      en: 'Where code meets drawing, music, and writing.',
      id: 'Tempat kode bertemu gambar, musik, dan tulisan.',
    },
    micro: {
      en: 'Creative Workflow & AI Prompting',
      id: 'Creative Workflow & AI Prompting',
    },
  },
] as const;

/** Calibration gate (Plate 01) copy. */
export const lensCopy = {
  en: {
    plateTag: 'DZANX — PLATE 01',
    title: 'The Lens',
    subtitle: 'Optical calibration',
    audioOff: 'Audio: off',
    audioOn: 'Audio: on',
    audioAria: 'Toggle ambient deep-space audio',
    skip: 'Skip',
    enter: 'Enter orbit',
    focusLabel: 'Focus distance',
    rulerAria: 'Focus distance. Use left and right arrow keys, drag, or scroll to focus.',
    meter: 'm',
    infinity: '∞',
    lockedTag: 'Optics locked',
    hints: {
      start: 'Adjust the focuser below — or scroll gently — to resolve the starfield.',
      zoom: 'Keep turning toward ∞ to lock onto the singularity.',
      locked: 'Optics locked [∞] — scroll to enter orbit.',
      afterLock: 'Hover any ringed node to inspect · Scroll to traverse further plates.',
    },
    labels: {
      fl: 'Focal length',
      aperture: 'Aperture',
      fov: 'Field of view',
      resolution: 'Resolution · Dawes',
      distance: 'Distance',
      calibration: 'Calibration',
      target: 'Target · Sgr A*',
      epoch: 'Epoch',
    },
  },
  id: {
    plateTag: 'DZANX — PELAT 01',
    title: 'Lensa',
    subtitle: 'Kalibrasi optik',
    audioOff: 'Audio: mati',
    audioOn: 'Audio: nyala',
    audioAria: 'Nyalakan atau matikan audio luar angkasa',
    skip: 'Lewati',
    enter: 'Masuk orbit',
    focusLabel: 'Jarak fokus',
    rulerAria: 'Jarak fokus. Gunakan tombol panah kiri dan kanan, seret, atau gulir untuk memfokuskan.',
    meter: 'm',
    infinity: '∞',
    lockedTag: 'Optik terkunci',
    hints: {
      start: 'Geser focuser di bawah — atau gulir perlahan — untuk menajamkan medan bintang.',
      zoom: 'Terus putar menuju ∞ untuk mengunci singularitas.',
      locked: 'Optik terkunci [∞] — gulir untuk masuk orbit.',
      afterLock: 'Arahkan kursor ke simpul bercincin untuk memeriksa · Gulir untuk melintasi pelat berikutnya.',
    },
    labels: {
      fl: 'Panjang fokus',
      aperture: 'Apertur',
      fov: 'Medan pandang',
      resolution: 'Resolusi · Dawes',
      distance: 'Jarak',
      calibration: 'Kalibrasi',
      target: 'Target · Sgr A*',
      epoch: 'Epok',
    },
  },
} as const;

/** Header view controls, HUD labels, and the bottom plate navigator. */
export const chromeCopy = {
  en: {
    viewModesAria: 'Site controls',
    calibrate: 'Calibrate',
    projects: 'Projects',
    telemetry: 'Telemetry',
    telemetryAria: 'Toggle telemetry overlay grid and HUD units',
    reenterLens: 'Re-enter the lens',
    fl: 'FL',
    fov: 'FOV',
    resolution: 'θ Dawes',
    scrubAria: 'Section plates',
    dockScroll: 'Scroll',
    dockNextLabel: 'Scroll to the next section',
  },
  id: {
    viewModesAria: 'Kontrol situs',
    calibrate: 'Kalibrasi',
    projects: 'Proyek',
    telemetry: 'Telemetri',
    telemetryAria: 'Tampilkan atau sembunyikan kisi dan satuan HUD telemetri',
    reenterLens: 'Masuk kembali ke lensa',
    fl: 'FL',
    fov: 'FOV',
    resolution: 'θ Dawes',
    scrubAria: 'Pelat bagian',
    dockScroll: 'Gulir',
    dockNextLabel: 'Gulir ke bagian berikutnya',
  },
} as const;
