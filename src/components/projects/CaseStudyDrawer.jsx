import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowUpRight, Github, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useDialog } from '../../hooks/useDialog';
import { projects as allProjects } from '../../data/portfolio';

export default function CaseStudyDrawer({ project, onClose, triggerRef }) {
  const { t, lang } = useLanguage();
  const panelRef = useRef(null);
  const open = Boolean(project);

  useDialog(open, onClose, panelRef, triggerRef);

  if (!project) return null;

  const story = project.caseStudy;
  const total = String(allProjects.length).padStart(2, '0');

  return createPortal(
    <div className="drawer-root">
      <div className="drawer__scrim" aria-hidden="true" onClick={onClose} />

      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
        tabIndex={-1}
        ref={panelRef}
        data-component="case-study-drawer"
        data-lenis-prevent
      >
        <div className="drawer__bar">
          <span className="mono mono--xs drawer__bar-label">
            {t.caseStudy.kicker} — {project.catalog}
          </span>
          <button type="button" className="drawer__close" onClick={onClose} data-autofocus>
            {t.common.close}
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer__body">
          <p className="mono mono--xs drawer__status">
            {project.status[lang]} · {project.type[lang]}
          </p>
          <h2 id="case-study-title" className="drawer__title">
            {project.title[lang]}
          </h2>
          <p className="drawer__lead">{project.description[lang]}</p>

          <figure className="drawer__media">
            <img
              src={project.image}
              alt={project.imageAlt[lang]}
              width="1600"
              height="1000"
              loading="lazy"
              decoding="async"
            />
          </figure>

          <dl className="drawer__meta">
            <div>
              <dt>{t.caseStudy.role}</dt>
              <dd>{project.role[lang]}</dd>
            </div>
            <div>
              <dt>{t.caseStudy.type}</dt>
              <dd>{project.type[lang]}</dd>
            </div>
            <div>
              <dt>{t.caseStudy.status}</dt>
              <dd>{project.status[lang]}</dd>
            </div>
            <div>
              <dt>{t.caseStudy.context}</dt>
              <dd>{project.context[lang]}</dd>
            </div>
          </dl>

          <section className="drawer__section" aria-labelledby="case-problem">
            <h3 id="case-problem" className="drawer__section-label">
              <span className="mono">01</span> {t.caseStudy.problem}
            </h3>
            <p>{story.problem[lang]}</p>
          </section>

          <section className="drawer__section" aria-labelledby="case-approach">
            <h3 id="case-approach" className="drawer__section-label">
              <span className="mono">02</span> {t.caseStudy.approach}
            </h3>
            <ol className="drawer__steps">
              {story.approach.map((step, index) => (
                <li className="drawer__step" key={step.en}>
                  <span className="drawer__step-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{step[lang]}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="drawer__section" aria-labelledby="case-stack">
            <h3 id="case-stack" className="drawer__section-label">
              <span className="mono">03</span> {t.caseStudy.stack}
            </h3>
            <ul className="drawer__chips">
              {project.stack.map((item) => (
                <li className="drawer__chip" key={item}>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="drawer__section" aria-labelledby="case-takeaways">
            <h3 id="case-takeaways" className="drawer__section-label">
              <span className="mono">04</span> {t.caseStudy.takeaways}
            </h3>
            <ul className="drawer__takeaways">
              {story.takeaways.map((item, index) => (
                <li className="drawer__takeaway" key={item.en}>
                  <span className="drawer__step-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{item[lang]}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="drawer__foot">
            {project.demoUrl || project.repoUrl ? (
              <div className="drawer__links">
                {project.demoUrl ? (
                  <div className="drawer__link-row">
                    <span className="drawer__link-label">{t.caseStudy.live}</span>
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
                  </div>
                ) : null}

                {project.repoUrl ? (
                  <div className="drawer__link-row">
                    <span className="drawer__link-label">{t.caseStudy.source}</span>
                    <a
                      className="text-link"
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github size={14} strokeWidth={1.5} aria-hidden="true" />
                      {t.projects.viewGithub}
                      <span className="sr-only"> ({t.projects.newTab})</span>
                    </a>
                  </div>
                ) : null}
              </div>
            ) : null}

            <button type="button" className="text-link drawer__back" onClick={onClose}>
              <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
              {t.caseStudy.back}
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
