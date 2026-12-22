import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, Check } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { links } from '../../data/portfolio';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ORDER = ['name', 'email', 'message'];

function validate(values, errors) {
  const next = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) next.name = errors.nameRequired;
  if (!email) next.email = errors.emailRequired;
  else if (!EMAIL_RE.test(email)) next.email = errors.emailInvalid;
  if (!message) next.message = errors.messageRequired;
  else if (message.length < 10) next.message = errors.messageShort;

  return next;
}

export default function TransmissionForm() {
  const { t } = useLanguage();
  const [values, setValues] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | ready
  const [attempted, setAttempted] = useState(false);

  const timers = useRef([]);
  const mailtoRef = useRef('');
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);
  const fieldRefs = { name: nameRef, email: emailRef, message: messageRef };

  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    },
    []
  );

  const buildMailto = (input) => {
    const subject = `${t.contact.subject} ${input.name.trim()}`;
    const body = `${input.message.trim()}\n\n—\n${input.name.trim()}\n${input.email.trim()}`;
    return `mailto:${links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const next = { ...values, [name]: value };
    setValues(next);

    if (errors[name]) {
      const checked = validate(next, t.contact.errors);
      setErrors((prev) => {
        const updated = { ...prev };
        if (checked[name]) updated[name] = checked[name];
        else delete updated[name];
        return updated;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validate(values, t.contact.errors);
    setErrors(found);
    setAttempted(true);

    const firstBad = ORDER.find((key) => found[key]);
    if (firstBad) {
      setStatus('idle');
      const field = fieldRefs[firstBad].current;
      if (field) field.focus();
      return;
    }

    const href = buildMailto(values);
    mailtoRef.current = href;
    setStatus('sending');
    const timer = window.setTimeout(() => {
      window.location.href = href;
      setStatus('ready');
    }, 550);
    timers.current.push(timer);
  };

  const handleAgain = () => {
    if (mailtoRef.current) window.location.href = mailtoRef.current;
  };

  const errorKeys = ORDER.filter((key) => errors[key]);
  const sending = status === 'sending';

  return (
    <form
      className="tx-form"
      noValidate
      onSubmit={handleSubmit}
      data-component="transmission-form"
      aria-labelledby="tx-form-title"
    >
      <div className="tx-form__head">
        <strong id="tx-form-title">{t.contact.formLegend}</strong>
        <span className="mono mono--xs">Mailto / 01</span>
      </div>

      {attempted && errorKeys.length > 0 ? (
        <p className="tx-form__summary" role="alert">
          <AlertCircle size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{t.contact.errors.summary}</span>
        </p>
      ) : null}

      {status === 'ready' ? (
        <div className="tx-success" role="status" aria-live="polite">
          <p className="tx-success__title">
            <Check size={16} strokeWidth={1.5} aria-hidden="true" />
            {t.contact.successTitle}
          </p>
          <p className="tx-success__body">{t.contact.successBody}</p>
          <button type="button" className="text-link" onClick={handleAgain}>
            {t.contact.again}
            <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div className="field">
        <label className="field__label" htmlFor="tx-name">
          {t.contact.fields.name}
        </label>
        <input
          ref={nameRef}
          id="tx-name"
          name="name"
          type="text"
          className="field__control"
          value={values.name}
          onChange={handleChange}
          placeholder={t.contact.fields.namePh}
          autoComplete="name"
          maxLength={80}
          required
          aria-invalid={errors.name ? 'true' : undefined}
          aria-describedby={errors.name ? 'tx-name-error' : undefined}
        />
        {errors.name ? (
          <p className="field__error" id="tx-name-error">
            <AlertCircle size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{errors.name}</span>
          </p>
        ) : null}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="tx-email">
          {t.contact.fields.email}
        </label>
        <input
          ref={emailRef}
          id="tx-email"
          name="email"
          type="email"
          inputMode="email"
          className="field__control"
          value={values.email}
          onChange={handleChange}
          placeholder={t.contact.fields.emailPh}
          autoComplete="email"
          maxLength={120}
          required
          aria-invalid={errors.email ? 'true' : undefined}
          aria-describedby={errors.email ? 'tx-email-error' : undefined}
        />
        {errors.email ? (
          <p className="field__error" id="tx-email-error">
            <AlertCircle size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{errors.email}</span>
          </p>
        ) : null}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="tx-message">
          {t.contact.fields.message}
        </label>
        <textarea
          ref={messageRef}
          id="tx-message"
          name="message"
          rows={5}
          className="field__control"
          value={values.message}
          onChange={handleChange}
          placeholder={t.contact.fields.messagePh}
          maxLength={2000}
          required
          aria-invalid={errors.message ? 'true' : undefined}
          aria-describedby={errors.message ? 'tx-message-error' : undefined}
        />
        {errors.message ? (
          <p className="field__error" id="tx-message-error">
            <AlertCircle size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{errors.message}</span>
          </p>
        ) : null}
      </div>

      <div className="tx-form__actions">
        <button type="submit" className="btn btn--solid" disabled={sending} aria-busy={sending}>
          {sending ? (
            <>
              <span className="spinner" aria-hidden="true" />
              {t.contact.sending}
            </>
          ) : (
            <>
              {t.contact.submit}
              <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </>
          )}
        </button>
        <p className="tx-form__privacy">{t.contact.privacy}</p>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {sending ? t.contact.sending : ''}
      </p>
    </form>
  );
}
