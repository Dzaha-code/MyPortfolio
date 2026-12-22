import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { heroModelUrl, heroTitle, links } from '../../data/portfolio';
import Magnetic from '../common/Magnetic';
import BlackHoleScene from './BlackHoleScene';
import { HeroCallouts, HeroCalloutList } from './Callouts';

export default function Hero() {
  const { lang, t } = useLanguage();
  const [activeCallout, setActiveCallout] = useState(null);

  return (
    <section
      id="home"
      className="hero hero--horizon"
      data-component="hero-section"
      aria-labelledby="hero-title"
    >
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="mono hero__eyebrow">
            <span>{t.hero.index}</span>
            <span className="hero__eyebrow-dot" aria-hidden="true" />
            <span className="hero__avail">{t.hero.availability}</span>
          </p>

          <h1 id="hero-title" className="hero__title">
            <span className="hero__title-lead">{heroTitle[lang].lead}</span>{' '}
            <span className="hero__title-tail">{heroTitle[lang].tail}</span>
          </h1>

          <p className="mono hero__role">{t.hero.kicker}</p>
          <p className="hero__lead lead" lang={lang}>
            {t.hero.lead}
          </p>

          <div className="hero__actions">
            <Magnetic>
              <a className="btn btn--solid" href="#projects">
                {t.hero.explore}
                <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                className="btn btn--ghost"
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.hero.githubAria}
              >
                {t.hero.github}
                <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
              </a>
            </Magnetic>
          </div>
        </div>

        <div className="hero__scene" aria-hidden="true">
          <BlackHoleScene modelUrl={heroModelUrl} />
        </div>
      </div>

      <HeroCallouts active={activeCallout} onActivate={setActiveCallout} />

      <div className="container hero__mobile">
        <HeroCalloutList active={activeCallout} onActivate={setActiveCallout} />
      </div>
    </section>
  );
}
