import React, { useState } from 'react';
import { CalendarDays, MapPin, Plus } from 'lucide-react';
import { LocaleProvider, LanguageSelector, useLocale } from '../Locale.jsx';
import { SiteMenu } from '../SiteMenu.jsx';
import { Privacy } from '../Privacy.jsx';
import { TripForm } from '../TripForm.jsx';
import { legalIdentity } from '../legal-identity.mjs';
import questions from '../faq.json';
import smallBridge from './media/ponte-768.webp';
import largeBridge from './media/ponte-1584.webp';
import './editorial.css';

const asset = (name) => '/assets/' + name;
const reviews = 'https://maps.app.goo.gl/aCAXYqSYsQDSt7teA';
const services = [
  [
    'Traslados de aeroporto',
    'Congonhas, Guarulhos e Viracopos. Combine o terminal, a bagagem e o ponto de encontro.',
    'airport.webp',
  ],
  [
    'Agenda corporativa',
    'Reuniões em endereços diferentes, com horários e paradas alinhados antes do primeiro embarque.',
    'corporate.webp',
  ],
  [
    'Eventos e receptivo',
    'Planeje a chegada e combine onde reencontrar seu motorista ao fim do evento.',
    'events.webp',
  ],
  [
    'Hotel, evento e aeroporto',
    'Integre os trechos da sua estadia em um roteiro, da chegada ao embarque de volta.',
    'corporate.webp',
  ],
];
const servicePages = [
  'transfer-aeroportos',
  'transporte-corporativo',
  'transporte-eventos',
];
const categories = [
  'Sedã executivo',
  'Sedã premium',
  'SUV executivo',
  'Minivan executiva',
  'Van executiva',
];
const steps = [
  [
    'Conte o trajeto',
    'Informe de onde sai, para onde vai e quem viaja com você.',
  ],
  [
    'Receba a proposta',
    'Henrico verifica a agenda, o veículo, o valor e as condições.',
  ],
  [
    'Combine o embarque',
    'Com a reserva confirmada, você recebe o ponto de encontro e a identificação de quem vai dirigir.',
  ],
];

function Header() {
  const { t } = useLocale();
  return (
    <header className="masthead">
      <div className="wrap masthead-inner">
        <a href="#inicio" aria-label={t('MotoristaOPS — início')}>
          <img
            className="wordmark"
            src={asset('logo-horizontal.webp')}
            alt="MotoristaOPS por Henrico Amaral"
            width="906"
            height="246"
          />
        </a>
        <SiteMenu />
        <LanguageSelector />
      </div>
    </header>
  );
}

function Opening() {
  const { t } = useLocale();
  return (
    <>
      <section className="opening" id="inicio" aria-labelledby="headline">
        <div className="opening-copy">
          <p className="kicker">{t('Chauffeur & Transporte Executivo')}</p>
          <h1 id="headline">
            {t('Sua agenda merece')} <span>{t('uma condução')}</span>{' '}
            <em>{t('à altura.')}</em>
          </h1>
          <p className="intro">
            {t(
              'Transporte executivo em São Paulo para aeroportos, reuniões e viagens programadas. Atendimento direto com Henrico Amaral.',
            )}
          </p>
          <a className="main-action" href="#orcamento">
            <CalendarDays aria-hidden="true" size={18} />
            {t('Solicitar orçamento')}
          </a>
        </div>
        <figure className="city-frame">
          <img
            src={largeBridge}
            srcSet={smallBridge + ' 768w, ' + largeBridge + ' 1584w'}
            sizes="(max-width: 760px) 100vw, 53vw"
            alt={t(
              'Vista aérea da Ponte Estaiada e das vias de São Paulo à noite.',
            )}
            width="1584"
            height="891"
            fetchPriority="high"
          />
          <figcaption>
            <MapPin size={15} aria-hidden="true" />
            {t('Ponte Estaiada · São Paulo')}
          </figcaption>
        </figure>
      </section>
      <section className="booking" id="orcamento" aria-labelledby="trip-title">
        <div className="wrap">
          <h2 id="trip-title">{t('Planeje seu trajeto.')}</h2>
          <TripForm compact getAsset={asset} />
          <noscript>
            <a href={legalIdentity.contactUrl}>{t('Falar no WhatsApp')}</a>
          </noscript>
        </div>
      </section>
    </>
  );
}

function Services() {
  const { t } = useLocale();
  const [active, setActive] = useState(0);
  return (
    <section
      className="paper section"
      id="servicos"
      aria-labelledby="services-title"
    >
      <div className="wrap">
        <p className="kicker">{t('Serviços')}</p>
        <h2 id="services-title">{t('Transporte para cada agenda.')}</h2>
        <div className="service-layout">
          <figure className="service-photo">
            <img
              key={services[active][2]}
              src={asset(services[active][2])}
              alt=""
              width="900"
              height="620"
              loading="lazy"
            />
            <figcaption>{t('Imagem ilustrativa')}</figcaption>
          </figure>
          <div className="service-list">
            {services.map(([name, description], index) => (
              <details
                key={name}
                name="services"
                open={active === index}
                onToggle={(event) => {
                  if (event.currentTarget.open) setActive(index);
                }}
              >
                <summary>
                  <h3>{t(name)}</h3>
                  <Plus size={20} aria-hidden="true" />
                </summary>
                <p>{t(description)}</p>
                {servicePages[index] && (
                  <a
                    className="service-detail"
                    href={'/servicos/' + servicePages[index] + '/'}
                    hrefLang="pt-BR"
                  >
                    {t('Detalhes do serviço')}
                  </a>
                )}
              </details>
            ))}
            <p className="small-note">
              {t(
                'Também sob consulta: viagens intermunicipais, motorista por hora e transporte para consultas e exames.',
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fleet() {
  const { t } = useLocale();
  return (
    <section
      className="fleet section"
      id="veiculos"
      aria-labelledby="fleet-title"
    >
      <div className="wrap columns">
        <div>
          <p className="kicker">{t('Veículos')}</p>
          <h2 id="fleet-title">
            Omoda 5<br />
            <em>Luxury.</em>
          </h2>
          <p className="body-copy">
            {t(
              'O SUV cinza da MotoristaOPS atende trajetos com até quatro passageiros. Informe a quantidade e o tamanho das malas para conferir o espaço.',
            )}
          </p>
        </div>
        <div>
          <h3>{t('Categorias com parceiros')}</h3>
          <ul className="fleet-list">
            {categories.map((name) => (
              <li key={name}>{t(name)}</li>
            ))}
          </ul>
          <p className="small-note">
            {t(
              'Modelo, lugares, bagagem e disponibilidade são confirmados no orçamento.',
            )}
          </p>
        </div>
      </div>
    </section>
  );
}

function Process() {
  const { t } = useLocale();
  return (
    <section
      id="processo"
      className="paper section"
      aria-labelledby="process-title"
    >
      <div className="wrap">
        <p className="kicker">{t('Como funciona')}</p>
        <h2 id="process-title">{t('Antes do embarque.')}</h2>
        <ol className="steps">
          {steps.map(([name, copy]) => (
            <li key={name}>
              <h3>{t(name)}</h3>
              <p>{t(copy)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function People() {
  const { t } = useLocale();
  return (
    <section
      className="people section"
      id="quem-dirige"
      aria-labelledby="person-title"
    >
      <div className="wrap people-inner">
        <img
          className="portrait"
          src={asset('henrico-original.webp')}
          width="848"
          height="1264"
          loading="lazy"
          alt="Henrico Amaral"
        />
        <div>
          <p className="kicker">{t('Quem atende')}</p>
          <h2 id="person-title">Henrico Amaral.</h2>
          <p className="lede">
            {t('Do primeiro contato ao desembarque, você fala comigo.')}
          </p>
          <p className="body-copy">
            {t(
              'Eu organizo o roteiro e posso conduzir pessoalmente ou coordenar o atendimento com um parceiro. Você sabe quem vem buscar você antes do embarque.',
            )}
          </p>
          <section
            className="proof"
            id="avaliacoes"
            aria-labelledby="review-title"
          >
            <h3 id="review-title">{t('Avaliações de passageiros')}</h3>
            <a className="underlink" href={reviews}>
              {t('Ler avaliações no Google')}
            </a>
          </section>
        </div>
      </div>
    </section>
  );
}

function Questions() {
  const { t } = useLocale();
  return (
    <section id="duvidas" className="paper section" aria-labelledby="faq-title">
      <div className="wrap columns">
        <div>
          <p className="kicker">{t('Dúvidas')}</p>
          <h2 id="faq-title">{t('Perguntas frequentes.')}</h2>
        </div>
        <div className="questions">
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                {t(q)}
                <Plus size={18} aria-hidden="true" />
              </summary>
              <p>{t(a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { t } = useLocale();
  return (
    <section className="closing section" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title">{t('Vamos combinar seu próximo trajeto?')}</h2>
        <div className="actions">
          <a className="main-action" href="#orcamento">
            {t('Solicitar orçamento')}
          </a>
          <a className="underlink" href={legalIdentity.contactUrl}>
            {t('Falar no WhatsApp')}
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useLocale();
  return (
    <footer>
      <div className="wrap footer-bar">
        <img
          className="wordmark"
          src={asset('logo-horizontal.webp')}
          alt="MotoristaOPS por Henrico Amaral"
          width="906"
          height="246"
        />
        <nav aria-label={t('Contato')}>
          <a href="tel:+5511988329725">(11) 98832-9725</a>
          <a href="https://www.instagram.com/motoristaops/">Instagram</a>
          <a href="https://www.tiktok.com/@motoristaops">TikTok</a>
        </nav>
      </div>
      <Privacy />
      <p className="wrap credit">
        {t('Fotografia da Ponte Estaiada')} ·{' '}
        <a href="https://unsplash.com/photos/u2rwF2C3wgo">
          Daniel Esteves / Unsplash
        </a>
      </p>
    </footer>
  );
}

export function App({ locale = 'pt' }) {
  return (
    <LocaleProvider locale={locale}>
      <Page />
    </LocaleProvider>
  );
}

function Page() {
  const { t } = useLocale();
  return (
    <div className="executive">
      <a className="skip" href="#conteudo">
        {t('Pular para o conteúdo')}
      </a>
      <Header />
      <main id="conteudo" tabIndex="-1">
        <Opening />
        <Services />
        <Fleet />
        <Process />
        <People />
        <Questions />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
