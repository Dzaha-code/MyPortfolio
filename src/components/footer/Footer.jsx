import { useCallback, useEffect, useRef } from 'react';
import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useExperience } from '../../context/ExperienceContext';
import { useLenis } from '../../context/SmoothScrollContext';
import { useBandungTime } from '../../hooks/useBandungTime';
import { links, plates, profile, telescope } from '../../data/portfolio';
import JupiterAscii from '../JupiterAscii';

const CV_MAILTO = `mailto:${links.email}?subject=CV%20Request`;

export default function Footer() {
  const { lang, setLang, t } = useLanguage();
  const { telemetry, setTelemetry, openLens } = useExperience();
  const { scrollToId } = useLenis();
  const time = useBandungTime();
  const copy = t.footer;
  const lensPlate = plates[0];

  // ---- projected leader lines -------------------------------------------
  // Kept imperative: JupiterAscii reports the projected limb anchors on each
  // paint and we move the two SVG hairlines directly, with zero React renders.
  const stageInnerRef = useRef(null);
  const jupiterSlotRef = useRef(null);
  const calloutARef = useRef(null);
  const calloutBRef = useRef(null);
  const lineARef = useRef(null);
  const lineBRef = useRef(null);
  const geometryRef = useRef(null);
  const projectionRef = useRef(null);

  const drawLeaders = useCallback(() => {
    const geo = geometryRef.current;
    const proj = projectionRef.current;
    const lineA = lineARef.current;
    const lineB = lineBRef.current;
    if (!geo || !lineA || !lineB || !proj) return;
    // Callout anchors are already stage-local; only the slot-local projected
    // sphere coordinates need the Jupiter wrapper offset added.
    lineA.setAttribute('x1', geo.startAX.toFixed(1));
    lineA.setAttribute('y1', geo.startAY.toFixed(1));
    lineA.setAttribute('x2', (geo.offX + proj.ax).toFixed(1));
    lineA.setAttribute('y2', (geo.offY + proj.ay).toFixed(1));
    lineB.setAttribute('x1', geo.startBX.toFixed(1));
    lineB.setAttribute('y1', geo.startBY.toFixed(1));
    lineB.setAttribute('x2', (geo.offX + proj.bx).toFixed(1));
    lineB.setAttribute('y2', (geo.offY + proj.by).toFixed(1));
  }, []);

  const handleProject = useCallback(
    (projection) => {
      projectionRef.current = projection;
      drawLeaders();
    },
    [drawLeaders]
  );

  useEffect(() => {
    const inner = stageInnerRef.current;
    const slot = jupiterSlotRef.current;
    const calloutA = calloutARef.current;
    const calloutB = calloutBRef.current;
    if (!inner || !slot || !calloutA || !calloutB) return undefined;
    let cancelled = false;

    const measure = () => {
      const ir = inner.getBoundingClientRect();
      const sr = slot.getBoundingClientRect();
      const ar = calloutA.getBoundingClientRect();
      const br = calloutB.getBoundingClientRect();
      // Jupiter wrapper sits at the slot inset; slot and wrapper share size.
      const slotX = sr.left - ir.left;
      const slotY = sr.top - ir.top;
      geometryRef.current = {
        offX: slotX,
        offY: slotY,
        startAX: ar.left - ir.left - 14,
        startAY: ar.bottom - ir.top - 6,
        startBX: br.left - ir.left - 14,
        startBY: br.top - ir.top + 6,
      };
      drawLeaders();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner);
    ro.observe(slot);
    ro.observe(calloutA);
    ro.observe(calloutB);
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }
    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [drawLeaders, lang]);

  const toggleLanguage = () => setLang(lang === 'en' ? 'id' : 'en');

  return (
    <footer className="site-footer" data-component="site-footer">
      {/* ── Top zone: brand + real navigation columns ─────────────── */}
      <div className="container footer__top">
        <div className="footer__brand">
          <a
            href="#home"
            className="footer__brand-mark"
            aria-label={`${profile.brand} — ${t.common.toTop}`}
          >
            {profile.brand}
          </a>
          <p className="footer__note">{copy.note}</p>
          <p className="footer__status">
            <span className="footer__status-dot" aria-hidden="true" />
            <span>{copy.status}</span>
            <span className="footer__status-meta">
              · WIB {time}
            </span>
          </p>
        </div>

        <div className="footer__cols">
          <nav className="footer__col" aria-label={copy.navLabel}>
            <h2 className="footer__col-title">{copy.columns.sections}</h2>
            <ul className="footer__list">
              {copy.sections.map((item) => (
                <li key={item.id}>
                  <a className="footer__link" href={`#${item.id}`}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col">
            <h2 className="footer__col-title">{copy.columns.connect}</h2>
            <ul className="footer__list">
              <li>
                <a
                  className="footer__link footer__link--stack"
                  href={links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="footer__link-row">
                    {copy.connect.github}
                    <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="footer__link-meta">{copy.connect.githubHandle}</span>
                  <span className="sr-only"> ({t.projects.newTab})</span>
                </a>
              </li>
              <li>
                <a
                  className="footer__link footer__link--stack"
                  href={links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="footer__link-row">
                    {copy.connect.linkedin}
                    <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="footer__link-meta">Muhammad Dzakwan H. F.</span>
                  <span className="sr-only"> ({t.projects.newTab})</span>
                </a>
              </li>
              <li>
                <a
                  className="footer__link footer__link--stack"
                  href={`mailto:${links.email}`}
                  aria-label={`${copy.connect.email} — ${links.email}`}
                >
                  <span className="footer__link-row">{copy.connect.email}</span>
                  <span className="footer__link-meta">{links.email}</span>
                </a>
              </li>
              <li>
                <a className="footer__link footer__link--stack" href={CV_MAILTO}>
                  <span className="footer__link-row">
                    {copy.connect.cv}
                    <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="footer__link-meta">{copy.connect.cvMeta}</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h2 className="footer__col-title">{copy.columns.colophon}</h2>
            <ul className="footer__list">
              <li>
                <button
                  type="button"
                  className="footer__link footer__link--stack"
                  onClick={toggleLanguage}
                >
                  <span className="footer__link-row">{copy.colophon.language}</span>
                  <span className="footer__link-meta">
                    {lang === 'en' ? 'EN → ID' : 'ID → EN'}
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer__link footer__link--stack"
                  onClick={() => openLens()}
                >
                  <span className="footer__link-row">
                    {copy.colophon.lens}
                    <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="footer__link-meta">
                    {lensPlate.no} — {lensPlate.short[lang]}
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer__link footer__link--stack"
                  aria-pressed={telemetry}
                  onClick={() => setTelemetry((value) => !value)}
                >
                  <span className="footer__link-row">{copy.colophon.telemetry}</span>
                  <span className="footer__link-meta">
                    {telemetry ? copy.colophon.on : copy.colophon.off}
                  </span>
                </button>
              </li>
            </ul>
          </div>

          <div className="footer__col footer__col--availability">
            <h2 className="footer__col-title">{copy.columns.availability}</h2>
            <dl className="footer__facts">
              <div className="footer__fact">
                <dt>{copy.availability.timeLabel}</dt>
                <dd>{time} WIB</dd>
              </div>
              <div className="footer__fact">
                <dt>{copy.availability.zoneLabel}</dt>
                <dd>{copy.availability.zoneValue}</dd>
              </div>
              <div className="footer__fact">
                <dt>{copy.availability.baseLabel}</dt>
                <dd>{copy.availability.baseValue}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* ── Legal divider + CC-BY-4.0 attribution ─────────────────── */}
      <div className="container footer__legal-wrap">
        <div className="footer__legal">
          <p className="footer__rights">{copy.rights}</p>
          <div className="footer__social" role="group" aria-label={copy.socialsLabel}>
            <a
              className="footer__icon-btn"
              href={links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub — ${copy.connect.githubHandle} (${t.projects.newTab})`}
            >
              <Github size={16} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a
              className="footer__icon-btn"
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn (${t.projects.newTab})`}
            >
              <Linkedin size={16} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* CC-BY-4.0 attribution for the optional Plate 02 Three.js model.
            Required wording — see public/assets/models/black-hole/license.txt. */}
        <div className="footer__credit">
          <p>
            This work is based on{' '}
            <a
              href="https://sketchfab.com/3d-models/black-hole-e410da98b1e5445eae2acafaaa53587d"
              target="_blank"
              rel="noopener noreferrer"
            >
              "Black Hole"
            </a>{' '}
            by{' '}
            <a
              href="https://sketchfab.com/Nestaeric"
              target="_blank"
              rel="noopener noreferrer"
            >
              NestaEric
            </a>{' '}
            licensed under{' '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
            >
              CC-BY-4.0
            </a>
            .
          </p>
          <button
            type="button"
            className="footer__to-top"
            onClick={() => scrollToId('home', { hash: false, focus: false })}
          >
            {t.common.toTop}
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>

      {/* ── Monumental stage: DZANX + real-time ASCII Jupiter ─────── */}
      <section className="footer-stage" data-component="footer-stage">
        <p className="sr-only">{copy.stageSummary}</p>

        <div className="footer-stage__inner" ref={stageInnerRef}>
          <div className="footer-stage__jupiter" ref={jupiterSlotRef}>
            <JupiterAscii onProject={handleProject} />
          </div>

          <p className="footer-stage__word" aria-hidden="true">
            {profile.brand}
          </p>

          <div
            className="footer-callout footer-callout--orbit"
            ref={calloutARef}
            aria-hidden="true"
          >
            <span className="footer-callout__primary">JOVIAN ORBIT · 5.2 AU</span>
            <span className="footer-callout__secondary">TILT 3.13° · ASCII RAY-CAST</span>
          </div>

          <div
            className="footer-callout footer-callout--earth"
            ref={calloutBRef}
            aria-hidden="true"
          >
            <span className="footer-callout__primary">
              BANDUNG · {telescope.coordinates.bandung.replace(' · ', ' ')}
            </span>
            <span className="footer-callout__secondary">SYS 200 OK · LIVE</span>
          </div>

          <svg
            className="footer-stage__leaders"
            aria-hidden="true"
            focusable="false"
          >
            <line ref={lineARef} x1="0" y1="0" x2="0" y2="0" />
            <line ref={lineBRef} x1="0" y1="0" x2="0" y2="0" />
          </svg>

          <p className="footer-stage__readout" aria-hidden="true">
            <span className="footer-stage__status">200 OK</span>
            <span className="footer-stage__sep" />
            <span className="footer-stage__lock">SIGNAL LOCKED · BANDUNG, ID</span>
          </p>
        </div>
      </section>
    </footer>
  );
}
