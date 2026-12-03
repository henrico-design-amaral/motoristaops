import { recordContact } from './analytics.mjs';
import React, { useState, useRef, useEffect } from 'react';
import { useLocale } from './Locale.jsx';
import { ArrowRight, Check } from 'lucide-react';
import { useMessageMotion } from './Motion.jsx';
import { prepareTripRequest, localToday } from './trip-request.mjs';
import { enhancePlacesFields } from './places-autocomplete.mjs';
import './places-autocomplete.css';

export function TripForm({ getAsset, compact = false }) {
  const { t: _, locale } = useLocale();
  const more = useRef(null);
  const [today, setToday] = useState(undefined);
  useEffect(() => setToday(localToday()), []);
  const [errors, setErrors] = useState({});
  const [prepared, setPrepared] = useState(null);
  const readyHeading = useRef(null),
    readyCard = useRef(null);
  const origemInputRef = useRef(null),
    destinoInputRef = useRef(null);
  const origemMountRef = useRef(null),
    destinoMountRef = useRef(null);
  useEffect(() => {
    let disposed = false,
      cleanup = () => {};
    const fields = [
      { input: origemInputRef.current, mount: origemMountRef.current },
      { input: destinoInputRef.current, mount: destinoMountRef.current },
    ];
    enhancePlacesFields(fields, {
      locale,
      onSelect(name) {
        setPrepared(null);
        setErrors((current) => {
          if (!current[name]) return current;
          const next = { ...current };
          delete next[name];
          return next;
        });
      },
    })
      .then((dispose) => {
        if (disposed) dispose();
        else cleanup = dispose;
      })
      .catch(() => {});
    return () => {
      disposed = true;
      cleanup();
    };
  }, [locale]);
  useMessageMotion(readyCard, prepared);
  useEffect(() => {
    if (prepared) readyHeading.current?.focus();
  }, [prepared]);
  const prepare = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = prepareTripRequest(
      Object.fromEntries(new FormData(form)),
      undefined,
      locale,
    );
    for (const name of ['data', 'horario'])
      if (form.elements[name].validity.badInput)
        result.errors[name] = _(
          name === 'data'
            ? 'Confira a data do trajeto.'
            : 'Confira o horário do trajeto.',
        );
    setErrors(result.errors);
    if (Object.keys(result.errors).length) {
      setPrepared(null);
      const invalid = form.elements[Object.keys(result.errors)[0]];
      if (more.current?.contains(invalid)) more.current.open = true;
      invalid?.focus();
      return;
    }
    setPrepared(result);
  };
  const changed = (event) => {
    setPrepared(null);
    const name = event.target.name;
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };
  const a11y = (name) => ({
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  const error = (name) =>
    errors[name] && (
      <p className="field-error" id={`${name}-error`}>
        {errors[name]}
      </p>
    );
  // Keep optional controls mounted so typed values survive collapsing the disclosure.
  const ReviewHeading = compact ? 'h3' : 'h4';
  const optionalFields = (
    <>
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="data">
            {_('Data')} <span>{_('(opcional)')}</span>
          </label>
          <input
            id="data"
            type="date"
            name="data"
            min={today}
            {...a11y('data')}
          />
          {error('data')}
        </div>
        <div className="form-field">
          <label htmlFor="horario">
            {_('Horário')} <span>{_('(opcional)')}</span>
          </label>
          <input id="horario" name="horario" type="time" {...a11y('horario')} />
          {error('horario')}
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="passageiros">{_('Passageiros')}</label>
        <select
          id="passageiros"
          name="passageiros"
          defaultValue="1"
          {...a11y('passageiros')}
        >
          {[1, 2, 3, 4].map((n) => (
            <option key={n}>{n}</option>
          ))}
          <option value="5+">{_('5 ou mais (sob consulta)')}</option>
        </select>
        {error('passageiros')}
      </div>
      <div className="form-field">
        <label htmlFor="detalhes">
          {_('Mais detalhes')} <span>{_('(opcional)')}</span>
        </label>
        <textarea
          id="detalhes"
          name="detalhes"
          placeholder={_('Malas, paradas, espera ou retorno')}
          maxLength="800"
          rows="2"
          {...a11y('detalhes')}
        />
        {error('detalhes')}
      </div>
    </>
  );
  return (
    <form
      className="trip-form"
      onSubmit={prepare}
      onChange={changed}
      noValidate
    >
      {!compact && (
        <>
          <p className="eyebrow">{_('Adiante os detalhes')}</p>
          <h3>{_('Vamos planejar seu trajeto?')}</h3>
          <p>
            {_(
              'Prepare a mensagem e revise os detalhes antes de abrir o WhatsApp.',
            )}
          </p>
          <p className="required-note">{_('* Campos obrigatórios')}</p>
        </>
      )}
      <div className="form-field">
        <label htmlFor="origem">
          {_('Origem')} <span aria-hidden="true">*</span>
        </label>
        <div className="mops-address-anchor">
          <input
            ref={origemInputRef}
            id="origem"
            name="origem"
            placeholder={_('Endereço completo de partida')}
            required
            maxLength="220"
            enterKeyHint="next"
            {...a11y('origem')}
          />
          <div className="mops-places-mount" ref={origemMountRef} />
        </div>
        {error('origem')}
      </div>
      <div className="form-field">
        <label htmlFor="destino">
          {_('Destino')} <span aria-hidden="true">*</span>
        </label>
        <div className="mops-address-anchor">
          <input
            ref={destinoInputRef}
            id="destino"
            name="destino"
            placeholder={_('Endereço completo de chegada')}
            required
            maxLength="220"
            enterKeyHint="next"
            {...a11y('destino')}
          />
          <div className="mops-places-mount" ref={destinoMountRef} />
        </div>
        {error('destino')}
      </div>
      {compact ? (
        <details className="trip-options" ref={more}>
          <summary>{_('Data, horário e passageiros')}</summary>
          {optionalFields}
        </details>
      ) : (
        optionalFields
      )}
      {Object.keys(errors).length > 0 && (
        <p className="form-feedback" role="alert">
          {_('Confira os campos indicados para continuar.')}
        </p>
      )}
      <button className="button primary" type="submit" disabled={!today}>
        <img className="brand-icon" src={getAsset('whatsapp.svg')} alt="" />
        <span>
          {prepared
            ? _('Atualizar mensagem')
            : _(compact ? 'Revisar solicitação' : 'Preparar mensagem')}
        </span>
        <ArrowRight aria-hidden="true" size={20} strokeWidth={1.75} />
      </button>
      {prepared && (
        <section
          ref={readyCard}
          className="message-ready"
          aria-labelledby="message-ready-title"
        >
          <ReviewHeading
            ref={readyHeading}
            id="message-ready-title"
            tabIndex="-1"
          >
            <Check aria-hidden="true" size={20} />
            {_('Mensagem preparada')}
          </ReviewHeading>
          <dl>
            {[
              [_('Origem'), prepared.summary.origem],
              [_('Destino'), prepared.summary.destino],
              [_('Data'), prepared.summary.data],
              [_('Horário'), prepared.summary.horario],
              [_('Passageiros'), prepared.summary.passageiros],
              ...(prepared.summary.detalhes
                ? [[_('Detalhes'), prepared.summary.detalhes]]
                : []),
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <button
            className="button primary"
            type="button"
            onClick={() => {
              window.open(prepared.href, '_blank', 'noopener,noreferrer');
              recordContact('formulario');
            }}
          >
            <img className="brand-icon" src={getAsset('whatsapp.svg')} alt="" />
            <span>{_('Abrir conversa no WhatsApp')}</span>
            <ArrowRight aria-hidden="true" size={20} strokeWidth={1.75} />
          </button>
        </section>
      )}
      <p className="form-note">
        {_(
          'Nada é enviado automaticamente. O atendimento só é reservado após confirmação.',
        )}
      </p>
      <div
        className="mops-form-privacy"
        aria-label={
          locale === 'en'
            ? 'Personal data and conditions'
            : locale === 'es'
              ? 'Datos personales y condiciones'
              : 'Dados pessoais e condições'
        }
      >
        <p>
          {locale === 'en'
            ? 'Purpose: plan and quote your journey. Opening WhatsApp passes the prepared text to that platform, but does not send a message to MotoristaOPS until you confirm.'
            : locale === 'es'
              ? 'Finalidad: planificar y presupuestar el viaje. Al abrir WhatsApp, el texto preparado llega a la plataforma, pero no se envía al servicio hasta que confirmes.'
              : 'Finalidade: planejar e orçar seu trajeto. Ao abrir o WhatsApp, o texto preparado pode ser processado pela plataforma antes do envio; nenhuma reserva é confirmada automaticamente.'}
        </p>
        <a className="privacy-link" href="/privacidade/">
          {locale === 'en'
            ? 'Privacy Policy'
            : locale === 'es'
              ? 'Política de Privacidad'
              : 'Política de Privacidade'}
        </a>
        <span aria-hidden="true"> · </span>
        <a className="privacy-link" href="/termos-de-uso/">
          {locale === 'en'
            ? 'Terms of Use'
            : locale === 'es'
              ? 'Términos de Uso'
              : 'Termos de Uso'}
        </a>
        <span aria-hidden="true"> · </span>
        <a className="privacy-link" href="/cancelamento/">
          {locale === 'en'
            ? 'Cancellations'
            : locale === 'es'
              ? 'Cancelación'
              : 'Cancelamento e Reembolso'}
        </a>
      </div>
    </form>
  );
}
