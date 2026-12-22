import { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useExperience } from '../../context/ExperienceContext';
import { useDialog } from '../../hooks/useDialog';
import { useBandungTime } from '../../hooks/useBandungTime';
import { chromeCopy, links, navItems } from '../../data/portfolio';
import AsciiScramble from '../AsciiScramble';

export default function MenuOverlay({ open, onClose, onNavigate, onExitComplete, triggerRef }) {
  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {open ? (
        <MenuPanel onClose={onClose} onNavigate={onNavigate} triggerRef={triggerRef} />
      ) : null}
    </AnimatePresence>
  );
}

function MenuPanel({ onClose, onNavigate, triggerRef }) {
  const { lang, t } = useLanguage();
  const { openLens } = useExperience();
  const chrome = chromeCopy[lang];
  const time = useBandungTime();
  const reduce = useReducedMotion();
  const panelRef = useRef(null);

  useDialog(true, onClose, panelRef, triggerRef);

  return (
    <motion.div
      id="site-menu"
      className="menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t.header.menu}
      tabIndex={-1}
      ref={panelRef}
      data-component="menu-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="menu-overlay__inner">
        <div className="menu-overlay__nav">
          <div className="menu-overlay__top mono mono--xs">
            <span>{t.menu.kicker}</span>
            <button type="button" className="menu-close" onClick={onClose} data-autofocus>
              {t.header.close}
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label={t.menu.linksLabel}>
            <ol className="menu-nav">
              {navItems.map((item, i) => {
                const copy = t.menu.items[i];
                return (
                  <motion.li
                    key={item.id}
                    className="menu-nav__item"
                    initial={reduce ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.55,
                      delay: reduce ? 0 : 0.05 + i * 0.045,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <a
                      href={`#${item.id}`}
                      className="menu-nav__link"
                      onClick={(event) => {
                        event.preventDefault();
                        onNavigate(item.id);
                      }}
                    >
                      <span className="mono mono--xs menu-nav__index">
                        <AsciiScramble text={item.index} duration={240} />
                      </span>
                      <span className="menu-nav__title">{copy.title}</span>
                      <span className="menu-nav__caption">{copy.caption}</span>
                      <ArrowUpRight
                        className="menu-nav__arrow"
                        size={22}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </a>
                  </motion.li>
                );
              })}
            </ol>
          </nav>
        </div>

        <aside className="menu-aside" aria-label={t.menu.kicker}>
          <div className="menu-aside__block">
            <p className="mono mono--xs menu-aside__label">{t.menu.statusLabel}</p>
            <p className="menu-aside__value">{t.menu.statusValue}</p>
          </div>
          <div className="menu-aside__block">
            <p className="mono mono--xs menu-aside__label">{t.menu.clockLabel}</p>
            <p className="menu-aside__clock">
              {time} <span className="menu-aside__zone">WIB</span>
            </p>
          </div>
          <div className="menu-aside__block menu-aside__block--wide">
            <p className="mono mono--xs menu-aside__label">{t.menu.channelLabel}</p>
            <a className="menu-aside__email" href={`mailto:${links.email}`}>
              {links.email}
            </a>
          </div>
          <div className="menu-aside__block">
            <p className="mono mono--xs menu-aside__label">{chrome.calibrate}</p>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                onClose();
                openLens();
              }}
            >
              {chrome.reenterLens}
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <div className="menu-aside__block">
            <p className="mono mono--xs menu-aside__label">{t.menu.socialLabel}</p>
            <div className="menu-aside__links">
              <a className="text-link" href={links.github} target="_blank" rel="noopener noreferrer">
                GitHub
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only"> ({t.projects.newTab})</span>
              </a>
              <a className="text-link" href={links.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only"> ({t.projects.newTab})</span>
              </a>
            </div>
          </div>
        </aside>
      </div>

      <div className="menu-overlay__foot mono mono--xs">
        <span>{t.menu.hint}</span>
        <span>{t.hero.coords}</span>
      </div>
    </motion.div>
  );
}
