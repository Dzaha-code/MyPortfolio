import { useLanguage } from '../../i18n/LanguageContext';
import SectionHead from '../common/SectionHead';
import Reveal from '../common/Reveal';

export default function Journey() {
  const { t } = useLanguage();

  return (
    <section
      id="journey"
      className="section journey"
      data-component="journey-section"
      aria-labelledby="journey-title"
    >
      <div className="container journey__container">
        <SectionHead label={t.journey.kicker} />

        <div className="journey__intro">
          <h2 id="journey-title" className="journey__title">
            {t.journey.title}
          </h2>
          <p className="lead journey__lede">{t.journey.intro}</p>
        </div>

        <Reveal>
          <div className="log" data-component="journey-log">
            <div className="log__bar mono mono--xs">
              <span className="log__file">{t.journey.file}</span>
              <span className="log__live">{t.journey.live}</span>
            </div>

            <ol className="log__entries">
              {t.journey.entries.map((entry) => (
                <li className="log__entry" key={entry.org}>
                  <span className="mono mono--xs log__stamp">{entry.stamp}</span>

                  <div className="log__main">
                    <h3 className="log__org">{entry.org}</h3>
                    <p className="log__role">{entry.role}</p>
                    <p className="log__body">{entry.body}</p>
                  </div>

                  <span className="mono log__status">{entry.status}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
