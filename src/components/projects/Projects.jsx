import { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { links, projects } from '../../data/portfolio';
import SectionHead from '../common/SectionHead';
import ProjectRow from './ProjectRow';
import CaseStudyDrawer from './CaseStudyDrawer';

export default function Projects() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState(null);
  const triggerRef = useRef(null);

  const visible = useMemo(
    () =>
      filter === 'all'
        ? projects
        : projects.filter((project) => project.categories.includes(filter)),
    [filter]
  );

  const openCase = useCallback((project, trigger) => {
    triggerRef.current = trigger || null;
    setActive(project);
  }, []);

  const closeCase = useCallback(() => setActive(null), []);

  return (
    <section
      id="projects"
      className="section projects"
      data-component="projects-section"
      aria-labelledby="projects-title"
    >
      <div className="container projects__container">
        <SectionHead label={t.projects.kicker} />

        <div className="projects__grid">
          <aside className="projects__rail">
            <h2 id="projects-title" className="projects__rail-title">
              {t.projects.title}
            </h2>
            <span className="projects__rail-line" aria-hidden="true" />
          </aside>

          <div className="projects__main">
            <div className="projects__head">
              <p className="lead projects__intro">{t.projects.intro}</p>
              <div
                className="projects__filters"
                role="group"
                aria-label={t.projects.filterLabel}
              >
                {t.projects.filters.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="filter"
                    aria-pressed={filter === item.id}
                    onClick={() => setFilter(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="mono mono--xs projects__count" role="status" aria-live="polite">
              {t.projects.count
                .replace('{shown}', String(visible.length))
                .replace('{total}', String(projects.length))}
            </p>

            {visible.length > 0 ? (
              <ol className="mission-list" aria-label={t.projects.listLabel}>
                {visible.map((project) => (
                  <ProjectRow key={project.slug} project={project} onOpen={openCase} />
                ))}
              </ol>
            ) : (
              <p className="lead projects__empty">{t.projects.empty}</p>
            )}

            <div className="projects__foot">
              <a
                className="text-link"
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.projects.reposCta}
                <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only"> ({t.projects.newTab})</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <CaseStudyDrawer project={active} onClose={closeCase} triggerRef={triggerRef} />
    </section>
  );
}
