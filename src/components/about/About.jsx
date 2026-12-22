import { ArrowDown } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import SectionHead from '../common/SectionHead';
import Reveal from '../common/Reveal';
import OrbitArtwork from './OrbitArtwork';
import StackMatrix from './StackMatrix';

export default function About() {
  const { t } = useLanguage();

  return (
    <section
      id="about"
      className="section about"
      data-component="about-section"
      aria-labelledby="about-title"
    >
      <div className="container">
        <SectionHead label={t.about.kicker} />

        <div className="about__grid">
          <Reveal className="about__art" y={20}>
            <figure className="orbit-frame">
              <OrbitArtwork />
              <figcaption>
                <span className="orbit-frame__tag orbit-frame__tag--tl">{t.about.artLabel}</span>
                <span className="orbit-frame__tag orbit-frame__tag--br">{t.about.artMeta}</span>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal className="about__narrative" delay={0.08}>
            <h2 id="about-title" className="about__title">
              {t.about.title}
            </h2>
            <p className="about__p">{t.about.p1}</p>
            <p className="about__p">{t.about.p2}</p>
            <p className="about__p">{t.about.p3}</p>

            <div className="about__disciplines">
              <p className="mono mono--xs about__sub-label">{t.about.disciplinesLabel}</p>
              <ul className="disciplines">
                {t.about.disciplines.map((item, index) => (
                  <li className="discipline" key={item.name}>
                    <span className="discipline__idx">{String(index + 1).padStart(2, '0')}</span>
                    <span className="discipline__name">{item.name}</span>
                    <span className="discipline__line">{item.line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a className="text-link about__jump" href="#stack">
              <ArrowDown size={14} strokeWidth={1.5} aria-hidden="true" />
              {t.about.jump}
            </a>
          </Reveal>
        </div>

        {/* No y-shift here: the #stack anchor is the scroll target, so the
            reveal must not offset its resting position while animating. */}
        <Reveal y={0}>
          <StackMatrix />
        </Reveal>
      </div>
    </section>
  );
}
