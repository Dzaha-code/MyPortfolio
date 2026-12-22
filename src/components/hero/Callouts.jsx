import { useLanguage } from '../../i18n/LanguageContext';
import { callouts } from '../../data/portfolio';

function Callout({ item, active, onActivate, variant }) {
  const { lang } = useLanguage();
  const style =
    variant === 'overlay' ? { left: `${item.x}%`, top: `${item.y}%` } : undefined;

  return (
    <button
      type="button"
      className={`callout callout--${variant} callout--${item.side} ${active ? 'is-active' : ''}`}
      style={style}
      aria-expanded={active}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') onActivate(item.id);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') onActivate(null);
      }}
      onFocus={() => onActivate(item.id)}
      onBlur={() => onActivate(null)}
      onClick={() => onActivate(active ? null : item.id)}
    >
      <span className="callout__node" aria-hidden="true" />

      {variant === 'overlay' ? (
        <svg
          className="callout__line"
          width="92"
          height="62"
          viewBox="0 0 92 62"
          aria-hidden="true"
        >
          <line x1="3" y1="58" x2="84" y2="8" pathLength="1" />
        </svg>
      ) : null}

      <span className="callout__body">
        <span className="callout__tag mono mono--xs">
          {item.node} — {item.locus[lang]}
        </span>
        <span className="callout__text">{item.text[lang]}</span>
        <span className="callout__micro mono mono--xs">{item.micro[lang]}</span>
      </span>
    </button>
  );
}

/** Desktop: hollow nodes on the outer ring; leader lines and frosted cards reveal on hover/focus. */
export function HeroCallouts({ active, onActivate }) {
  return (
    <div className="hero__callouts" data-component="hero-callouts">
      {callouts.map((item) => (
        <Callout
          key={item.id}
          item={item}
          active={active === item.id}
          onActivate={onActivate}
          variant="overlay"
        />
      ))}
    </div>
  );
}

/** Mobile / tablet: the same callouts as a quiet stacked list under the scene. */
export function HeroCalloutList({ active, onActivate }) {
  return (
    <ul className="hero__callout-list" data-component="hero-callouts-list">
      {callouts.map((item) => (
        <li key={item.id}>
          <Callout
            item={item}
            active={active === item.id}
            onActivate={onActivate}
            variant="list"
          />
        </li>
      ))}
    </ul>
  );
}
