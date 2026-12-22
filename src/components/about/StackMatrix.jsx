import { Code2, Database, PenTool, Server } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { plates } from '../../data/portfolio';

const ICONS = [Code2, Server, Database, PenTool];
const NUMBERS = ['01', '02', '03', '04'];

export default function StackMatrix() {
  const { lang, t } = useLanguage();
  const plate = plates.find((item) => item.id === 'stack') || plates[4];

  return (
    <div className="stack-block" id="stack" data-component="stack-matrix">
      <div className="stack-block__head">
        <div>
          <p className="mono mono--xs stack-block__plate">
            {plate.no} · {plate.short[lang]}
          </p>
          <h3 className="stack-block__title">{t.about.stackKicker}</h3>
        </div>
        <p className="stack-block__note">{t.about.stackIntro}</p>
      </div>

      <ul className="stack-grid">
        {t.about.stackGroups.map((group, index) => {
          const Icon = ICONS[index] || Code2;
          return (
            <li className="stack-cell" key={group.title}>
              <div className="stack-cell__top">
                <span className="stack-cell__icon">
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="mono mono--xs">{NUMBERS[index]}</span>
              </div>
              <h4 className="stack-cell__name">{group.title}</h4>
              <ul className="stack-cell__list">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
