import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useExperience } from '../../context/ExperienceContext';
import { useLenis } from '../../context/SmoothScrollContext';
import { chromeCopy, profile } from '../../data/portfolio';
import AsciiScramble from '../AsciiScramble';
import MenuOverlay from './MenuOverlay';

const SECTION_ORDER = ['home', 'projects', 'about', 'stack', 'journey', 'contact'];

export default function Header() {
  const { lang, setLang, t } = useLanguage();
  const { openLens, lensOpen, telemetry, setTelemetry } = useExperience();
  const { scrollToId } = useLenis();
  const chrome = chromeCopy[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const menuTriggerRef = useRef(null);
  const pendingNavRef = useRef(null);
  const calibrateRef = useRef(null);
  const projectsRef = useRef(null);
  const telemetryRef = useRef(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Track which plate is in view so the centre nav carries one crisp active dot.
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const marker = window.scrollY + window.innerHeight * 0.45;
      let id = 'home';
      for (const key of SECTION_ORDER) {
        const el = document.getElementById(key);
        if (!el) continue;
        if (el.getBoundingClientRect().top + window.scrollY <= marker) id = key;
      }
      setActiveSection(id);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const navigateNow = useCallback(
    (id) => {
      scrollToId(id, { focus: true, hash: true });
    },
    [scrollToId]
  );

  /**
   * From inside the menu we wait for the exit animation to finish so the
   * overlay releases its Lenis lock before the glide starts.
   */
  const handleNavigate = useCallback(
    (id) => {
      if (menuOpen) {
        pendingNavRef.current = id;
        setMenuOpen(false);
        return;
      }
      navigateNow(id);
    },
    [menuOpen, navigateNow]
  );

  const handleMenuExitComplete = useCallback(() => {
    const pending = pendingNavRef.current;
    pendingNavRef.current = null;
    if (!pending) return;
    navigateNow(pending);
  }, [navigateNow]);

  const handleCalibrate = () => {
    if (menuOpen) closeMenu();
    openLens();
  };

  const handleProjects = () => handleNavigate('projects');

  const handleWordmark = (event) => {
    event.preventDefault();
    if (menuOpen) {
      pendingNavRef.current = 'home';
      setMenuOpen(false);
    } else {
      scrollToId('home', { hash: true });
    }
  };

  const inProjects = !lensOpen && activeSection === 'projects';

  return (
    <>
      <header
        className={`site-header ${menuOpen ? 'is-menu-open' : ''}`}
        data-component="site-header"
      >
        <div className="container site-header__inner">
          {/* Zone 1 — wordmark */}
          <a
            href="#home"
            className="wordmark"
            aria-label={t.header.homeLabel}
            onClick={handleWordmark}
          >
            {profile.brand}
          </a>

          {/* Zone 2 — three sleek view links */}
          <nav
            className="header-nav"
            aria-label={chrome.viewModesAria}
            data-component="view-modes"
          >
            <button
              ref={calibrateRef}
              type="button"
              className={`header-nav__item ${lensOpen ? 'is-active' : ''}`}
              onClick={handleCalibrate}
            >
              <span className="header-nav__dot" aria-hidden="true" />
              <AsciiScramble text={chrome.calibrate} triggerRef={calibrateRef} />
            </button>
            <button
              ref={projectsRef}
              type="button"
              className={`header-nav__item ${inProjects ? 'is-active' : ''}`}
              aria-current={inProjects ? 'location' : undefined}
              onClick={handleProjects}
            >
              <span className="header-nav__dot" aria-hidden="true" />
              <AsciiScramble text={chrome.projects} triggerRef={projectsRef} />
            </button>
            <button
              ref={telemetryRef}
              type="button"
              className={`header-nav__item ${telemetry ? 'is-active' : ''}`}
              aria-pressed={telemetry}
              aria-label={chrome.telemetryAria}
              onClick={() => setTelemetry((value) => !value)}
            >
              <span className="header-nav__dot" aria-hidden="true" />
              <AsciiScramble text={chrome.telemetry} triggerRef={telemetryRef} />
            </button>
          </nav>

          {/* Zone 3 — language + menu */}
          <div className="header-right">
            <div className="lang" role="group" aria-label={t.header.language}>
              <button
                type="button"
                className="lang__btn"
                lang="en"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
              >
                EN
              </button>
              <span className="lang__sep" aria-hidden="true">
                /
              </span>
              <button
                type="button"
                className="lang__btn"
                lang="id"
                aria-pressed={lang === 'id'}
                onClick={() => setLang('id')}
              >
                ID
              </button>
            </div>

            <span className="header-right__rule" aria-hidden="true" />

            <button
              ref={menuTriggerRef}
              type="button"
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? t.common.closeMenu : t.common.openMenu}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span>{menuOpen ? t.header.close : t.header.menu}</span>
              <span className="menu-toggle__icon" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MenuOverlay
        open={menuOpen}
        onClose={closeMenu}
        onNavigate={handleNavigate}
        onExitComplete={handleMenuExitComplete}
        triggerRef={menuTriggerRef}
      />
    </>
  );
}
