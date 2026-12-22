import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { cv, links } from '../../data/portfolio';
import SectionHead from '../common/SectionHead';
import Reveal from '../common/Reveal';
import Magnetic from '../common/Magnetic';
import TransmissionForm from './TransmissionForm';

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* permission denied — try the legacy path below */
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export default function Contact() {
  const { t } = useLanguage();
  const [copyState, setCopyState] = useState('idle'); // idle | copied | failed
  const timer = useRef(0);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    []
  );

  const handleCopy = async () => {
    const ok = await copyText(links.email);
    setCopyState(ok ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopyState('idle'), 2800);
  };

  return (
    <section
      id="contact"
      className="section contact"
      data-component="contact-section"
      aria-labelledby="contact-title"
    >
      <div className="container contact__container">
        <SectionHead label={t.contact.kicker} />

        <div className="contact__grid">
          <Reveal className="contact__intro">
            <h2 id="contact-title" className="contact__title">
              {t.contact.title.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h2>
            <p className="lead contact__lead">{t.contact.lead}</p>

            <div className="contact__block">
              <p className="contact__label">
                <Mail size={14} strokeWidth={1.5} aria-hidden="true" />
                {t.contact.channel}
              </p>
              <div className="contact__email-row">
                <a className="contact__email" href={`mailto:${links.email}`}>
                  {links.email}
                </a>
                <Magnetic strength={5}>
                  <button type="button" className="btn btn--sm" onClick={handleCopy}>
                    {copyState === 'copied' ? (
                      <Check size={15} strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
                    )}
                    {copyState === 'copied' ? t.contact.copied : t.contact.copy}
                  </button>
                </Magnetic>
              </div>
              <p className="copy-feedback" role="status" aria-live="polite">
                {copyState === 'copied' ? (
                  <>
                    <Check size={13} strokeWidth={1.5} aria-hidden="true" />
                    <span>
                      {t.contact.copied} — {links.email}
                    </span>
                  </>
                ) : null}
                {copyState === 'failed' ? <span>{t.contact.copyFail}</span> : null}
              </p>
            </div>

            <div className="contact__block">
              <div className="cv-row">
                {cv.available ? (
                  <a className="btn btn--sm" href={cv.href} download>
                    {t.contact.cvLabel}
                  </a>
                ) : (
                  <a
                    className="btn btn--sm"
                    href={`mailto:${links.email}?subject=CV%20Request`}
                  >
                    {t.contact.cvLabel}
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div className="contact__facts">
              {t.contact.facts.map((fact) => (
                <div className="fact" key={fact.k}>
                  <span>{fact.k}</span>
                  <span>{fact.v}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="contact__form-wrap" delay={0.1}>
            <TransmissionForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
