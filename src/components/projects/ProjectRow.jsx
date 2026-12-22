import { useRef } from 'react';
import { Activity, ArrowUpRight, Box, Layers, UserRound } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useLanguage } from '../../i18n/LanguageContext';
import AsciiScramble from '../AsciiScramble';

export default function ProjectRow({ project, onOpen }) {
  const { t, lang } = useLanguage();
  const reduce = useReducedMotion();
  const rowRef = useRef(null);
  const mediaRef = useRef(null);
  const frame = useRef(0);

  const categories = project.categories
    .map((id) => {
      const match = t.projects.filters.find((f) => f.id === id);
      return match ? match.label : null;
    })
    .filter(Boolean);

  // Parallax crosshair reticle following the pointer over the preview.
  const handleMove = (event) => {
    if (reduce || event.pointerType === 'touch') return;
    const node = mediaRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    if (frame.current) return;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0;
      node.style.setProperty('--rx', `${x.toFixed(2)}%`);
      node.style.setProperty('--ry', `${y.toFixed(2)}%`);
      node.style.setProperty('--sx', `${((x - 50) * 0.06).toFixed(2)}px`);
      node.style.setProperty('--sy', `${((y - 50) * 0.06).toFixed(2)}px`);
    });
  };

  const handleLeave = () => {
    if (frame.current) {
      window.cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
    const node = mediaRef.current;
    if (node) {
      node.style.setProperty('--sx', '0px');
      node.style.setProperty('--sy', '0px');
    }
  };

  return (
    <li className="mission" data-component="project-row" ref={rowRef}>
      <div
        className="mission__media"
        ref={mediaRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <img
          src={project.image}
          alt={project.imageAlt[lang]}
          width="1600"
          height="1000"
          loading="lazy"
          decoding="async"
        />
        <span className="mission__reticle" aria-hidden="true">
          <span className="mission__reticle-ring" />
          <span className="mission__reticle-x" />
          <span className="mission__reticle-y" />
        </span>
      </div>

      <div className="mission__body">
        <div className="mono mono--xs mission__top">
          <span className="mission__no">
            <AsciiScramble text={project.catalog} duration={280} triggerRef={rowRef} />
          </span>
          <span>{categories.join(' · ')}</span>
        </div>

        <h3 className="mission__title">{project.title[lang]}</h3>
        <p className="mono mono--xs mission__context">{project.context[lang]}</p>
        <p className="mission__desc">{project.description[lang]}</p>

        <dl className="mission__meta">
          <div className="mission__meta-row">
            <dt>
              <UserRound size={14} strokeWidth={1.5} aria-hidden="true" />
              {t.projects.labels.role}
            </dt>
            <dd>{project.role[lang]}</dd>
          </div>
          <div className="mission__meta-row">
            <dt>
              <Layers size={14} strokeWidth={1.5} aria-hidden="true" />
              {t.projects.labels.stack}
            </dt>
            <dd>{project.stack.join(' · ')}</dd>
          </div>
          <div className="mission__meta-row">
            <dt>
              <Box size={14} strokeWidth={1.5} aria-hidden="true" />
              {t.projects.labels.type}
            </dt>
            <dd>{project.type[lang]}</dd>
          </div>
          <div className="mission__meta-row">
            <dt>
              <Activity size={14} strokeWidth={1.5} aria-hidden="true" />
              {t.projects.labels.status}
            </dt>
            <dd>{project.status[lang]}</dd>
          </div>
        </dl>

        <div className="mission__actions">
          <button
            type="button"
            className="btn btn--sm"
            aria-haspopup="dialog"
            onClick={(event) => onOpen(project, event.currentTarget)}
          >
            {t.projects.openCase}
            <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </button>

          {project.demoUrl || project.repoUrl ? (
            <div className="mission__links">
              {project.demoUrl ? (
                <a
                  className="text-link"
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.projects.liveDemo}
                  <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span className="sr-only"> ({t.projects.newTab})</span>
                </a>
              ) : null}

              {project.repoUrl ? (
                <a
                  className="text-link text-link--soft"
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.projects.viewGithub}
                  <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span className="sr-only"> ({t.projects.newTab})</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </li>
  );
}
