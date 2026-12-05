/** Static, dependency-free build. Source content remains editable and traceable. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(
  fs.readFileSync(path.join(root, "source-data.json"), "utf8"),
);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const t = (key) => `<span data-copy="${key}">${esc(data.copy[key][0])}</span>`;
const i = (name = "arrow") =>
  ({
    arrow:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m-7-7 7 7 7-7"/></svg>',
  })[name];
const custom = (pt, en, es) =>
  `<span data-text="${esc(JSON.stringify([pt, en, es]))}">${pt.split("<br>").map(esc).join("<br>")}</span>`;
const sectionHead = (n, kicker, title, extra = "") =>
  `<header class="section-head"><p class="eyebrow"><span class="chapter">${n}</span>${t(kicker)}</p><h2>${title}</h2>${extra}</header>`;
const nav = [
  ["servicos", 171],
  ["veiculos", 172],
  ["como-funciona", 173],
  ["atendimento", 174],
  ["duvidas", 176],
];
const fields = [
  ["nome", "text", 72, 'autocomplete="name" maxlength="100"'],
  ["email", "email", 73, 'autocomplete="email" maxlength="160"'],
  ["data", "date", 74, ""],
  ["hora", "time", 75, ""],
  ["origem", "text", 76, 'required maxlength="200" autocomplete="off"'],
  ["destino", "text", 77, 'required maxlength="200" autocomplete="off"'],
  [
    "pax",
    "number",
    78,
    'required min="1" max="99" step="1" inputmode="numeric"',
  ],
  [
    "malas",
    "number",
    79,
    'required min="0" max="99" step="1" inputmode="numeric"',
  ],
];
const select = (name, key) =>
  `<label class="field">${t(key)}<select name="${name}">${data.selectCopy[name].map((v, j) => `<option value="${j}">${esc(v[0])}</option>`).join("")}</select></label>`;
const servicePanels = data.services
  .map(
    (s, j) =>
      `<article class="service-panel" id="service-panel-${j}" role="tabpanel" aria-labelledby="service-tab-${j}" ${j ? "hidden" : ""}><img src="${s.image}" alt="" width="1280" height="720" loading="lazy" decoding="async"><div class="service-caption"><span class="index">${String(j + 1).padStart(2, "0")} / 08</span><h3>${t(s.keys[0])}</h3><p>${t(s.keys[1])}</p><a class="text-link" href="#orcamento" data-service="${s.service}">${t(178)}${i()}</a></div></article>`,
  )
  .join("\n");
const serviceTabs = data.services
  .map(
    (s, j) =>
      `<button type="button" role="tab" id="service-tab-${j}" aria-controls="service-panel-${j}" aria-selected="${j === 0}" tabindex="${j ? "-1" : "0"}"><span class="index">${String(j + 1).padStart(2, "0")}</span>${t(s.keys[0])}${i()}</button>`,
  )
  .join("\n");
const vehiclePanels = data.vehicles
  .map(
    (v, j) =>
      `<article class="vehicle-panel" id="vehicle-panel-${j}" role="tabpanel" aria-labelledby="vehicle-tab-${j}" ${j ? "hidden" : ""}><div class="vehicle-visual"><span class="vehicle-word" aria-hidden="true">${["SEDAN", "PREMIUM", "SUV", "MINIVAN", "VAN"][j]}</span><img src="${v.image}" width="282" height="141" alt="${esc(data.copy[v.keys[0]][0])} — imagem de referência" loading="lazy"><span class="vehicle-image-note">${custom("Imagem de referência", "Reference image", "Imagen de referencia")}</span></div><div class="vehicle-detail"><p class="eyebrow">${custom("Categoria", "Category", "Categoría")} / ${String(j + 1).padStart(2, "0")}</p><h3>${t(v.keys[0])}</h3><ul>${v.keys
        .slice(1)
        .map((k) => `<li>${t(k)}</li>`)
        .join(
          "",
        )}</ul><a class="button button-light" href="#orcamento" data-vehicle="${v.vehicle}">${custom("Consultar esta categoria", "Enquire about this category", "Consultar esta categoría")}${i()}</a></div></article>`,
  )
  .join("\n");
const vehicleTabs = data.vehicles
  .map(
    (v, j) =>
      `<button id="vehicle-tab-${j}" type="button" role="tab" aria-controls="vehicle-panel-${j}" aria-selected="${j === 0}" tabindex="${j ? "-1" : "0"}">${t(v.keys[0])}</button>`,
  )
  .join("");
const faq = data.faq
  .map((item, j) =>
    item
      .replace(/data-l=/g, "data-copy=")
      .replace(
        "<summary>",
        `<summary><span class="index">${String(j + 1).padStart(2, "0")}</span>`,
      ),
  )
  .join("\n");
const reviews = data.reviews
  .map((s, j) =>
    s
      .replace(/ hidden(?:="")?/g, "")
      .replace(/data-l=/g, "data-copy=")
      .replace('class="quote"', `class="quote" id="review-${j}"`),
  )
  .join("\n");
const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#070709">
  <meta name="robots" content="noindex,nofollow">
  <meta name="description" content="Transporte executivo em São Paulo para aeroportos, reuniões, eventos e viagens programadas. Atendimento coordenado por Henrico Amaral.">
  <title>MotoristaOPS — Chegue bem. Em qualquer agenda.</title>
  <link rel="preload" href="assets/source-00.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/hero.webp" as="image" fetchpriority="high">
  <link rel="stylesheet" href="styles.css">
  <noscript><style>.service-panel[hidden],.vehicle-panel[hidden]{display:grid!important;margin-top:24px}.service-selector,.vehicle-selector,.quick-booking,.booking-form{display:none!important}</style></noscript>
</head>
<body>
  <a class="skip" href="#conteudo">${t(6)}</a>
  <!-- Fixed navigation stays compact; native disclosure supplies keyboard behavior. -->
  <header class="site-header">
    <a class="brand" href="#inicio" aria-label="MotoristaOPS — início"><img src="${data.logo}" width="908" height="246" alt="MotoristaOPS por Henrico Amaral"></a>
    <nav class="desktop-nav" aria-label="Principal">${nav.map(([id, k]) => `<a href="#${id}">${t(k)}</a>`).join("")}</nav>
    <div class="header-actions"><div class="languages" role="group" aria-label="Idioma">${["PT", "EN", "ES"].map((l, j) => `<button type="button" data-lang="${j}" aria-pressed="${j === 0}" aria-label="${["Português", "English", "Español"][j]}">${l}</button>`).join("")}</div><a class="header-quote" href="#orcamento">${t(178)}${i()}</a></div>
    <details class="mobile-nav"><summary aria-label="Abrir navegação"><span></span><span></span></summary><nav aria-label="Menu móvel">${nav.map(([id, k]) => `<a href="#${id}">${t(k)}</a>`).join("")}<a href="#orcamento">${t(178)}</a></nav></details>
    <div class="reading-progress" aria-hidden="true"></div>
  </header>
  <main id="conteudo">
    <!-- Hero: supplied photograph, real HTML copy, deliberate one-time choreography. -->
    <section class="hero" id="inicio" aria-labelledby="hero-title">
      <div class="hero-image"><img src="assets/hero.webp" width="1672" height="941" alt="" fetchpriority="high" decoding="async"></div>
      <div class="hero-inner page-width">
        <p class="eyebrow hero-enter">${t(180)}</p>
        <h1 id="hero-title"><span class="line-mask"><span class="hero-line">${t(181)}</span></span><span class="line-mask"><span class="hero-line accent">${t(182)}</span></span></h1>
        <div class="hero-bottom hero-enter"><p>${t(183)}</p><a class="button button-gold" href="#orcamento">${t(178)}${i()}</a></div>
        <div class="hero-meta hero-enter"><span>${t(179)}</span><a href="#servicos">${custom("Conheça a experiência", "Discover the experience", "Descubra la experiencia")}${i("down")}</a></div>
      </div>
      <!-- Quick request is in normal flow: never layered over functional fields. -->
      <form class="quick-booking page-width" id="quick-booking" aria-label="Solicite seu transporte">
        <label>${t(188)}<input name="origem" autocomplete="off" required maxlength="200" placeholder="Local de partida"></label>
        <label>${t(189)}<input name="destino" autocomplete="off" required maxlength="200" placeholder="Local de chegada"></label>
        <label>${t(190)}<input type="date" name="data"></label>
        <label>${t(191)}<input type="time" name="hora"></label>
        <button class="button button-gold" type="submit">${custom("Planejar trajeto", "Plan my journey", "Planificar trayecto")}${i()}</button>
      </form>
    </section>

    <!-- Services: native buttons + ARIA tabs, with one photographic story at a time. -->
    <section class="services section-light" id="servicos" aria-labelledby="services-title">
      <div class="page-width">${sectionHead("01", 23, `<span id="services-title">${custom("Sua agenda muda.<br>O cuidado permanece.", "Your plans change.<br>The care stays.", "Su agenda cambia.<br>El cuidado permanece.")}</span>`)}
        <div class="services-layout"><div class="service-stage">${servicePanels}</div><div class="service-selector" role="tablist" aria-label="Serviços" aria-orientation="vertical">${serviceTabs}</div></div>
      </div>
    </section>

    <!-- Category photos stay thumbnails; no fake high-resolution enlargement. -->
    <section class="vehicles section-dark" id="veiculos" aria-labelledby="vehicles-title"><div class="page-width">
      ${sectionHead("02", 45, `<span id="vehicles-title">${custom("O espaço certo.<br>Para o seu momento.", "The right space.<br>For your moment.", "El espacio adecuado.<br>Para su momento.")}</span>`)}
      <div class="vehicle-selector" role="tablist" aria-label="Categorias de veículos">${vehicleTabs}</div>
      <div class="vehicle-stage">${vehiclePanels}</div><p class="fine">${t(154)}</p>
    </div></section>

    <section class="process section-light" id="como-funciona" aria-labelledby="process-title"><div class="page-width">
      ${sectionHead("03", 173, `<span id="process-title">${custom("Menos imprevistos.<br>Mais tranquilidade.", "Fewer surprises.<br>More peace of mind.", "Menos imprevistos.<br>Más tranquilidad.")}</span>`)}
      <ol class="process-list"><li><span class="step-number">01</span><h3>${custom("Conte seus planos.", "Tell us your plans.", "Cuéntenos sus planes.")}</h3><p>${t(117)}</p></li><li><span class="step-number">02</span><h3>${custom("Acerte os detalhes.", "Agree on the details.", "Acuerde los detalles.")}</h3><p>${t(65)}</p></li><li><span class="step-number">03</span><h3>${custom("Siga com tranquilidade.", "Travel with peace of mind.", "Viaje con tranquilidad.")}</h3><p>${custom("Na confirmação da reserva, você sabe quem vai buscar você.", "When your booking is confirmed, you know who will pick you up.", "Al confirmar la reserva, sabe quién le recogerá.")}</p></li></ol>
    </div></section>

    <section class="about section-light" id="atendimento" aria-labelledby="about-title"><div class="page-width about-layout">
      <figure class="portrait"><img src="${data.portrait}" width="600" height="750" alt="Henrico Amaral" loading="lazy" decoding="async"><figcaption>Henrico Amaral <span>${t(179)}</span></figcaption></figure>
      <div class="about-copy"><p class="eyebrow"><span class="chapter">04</span>${t(53)}</p><h2 id="about-title">${t(54)}</h2><p class="body-copy">${t(55)}</p><p class="signature-line">${t(56)}</p><a class="text-link" href="https://wa.me/5511988329725" target="_blank" rel="noopener noreferrer">${t(12)}${i()}</a></div>
    </div></section>

    <section class="reviews section-dark" id="avaliacoes" aria-labelledby="reviews-title"><div class="page-width">
      ${sectionHead("05", 59, `<span id="reviews-title">${custom("Quem viaja,<br>conta a história.", "Those who travel<br>tell the story.", "Quien viaja<br>cuenta la historia.")}</span>`, `<div class="review-controls"><button type="button" data-review-step="-1" aria-label="Avaliação anterior">${i()}</button><button type="button" data-review-step="1" aria-label="Próxima avaliação">${i()}</button></div>`)}
      <div class="review-track" tabindex="0" aria-label="Avaliações de clientes">${reviews}</div>
      <p class="review-origin">${custom("Depoimentos publicados no Google, preservados no idioma original.", "Reviews published on Google, kept in their original language.", "Reseñas publicadas en Google, conservadas en su idioma original.")}</p>
    </div></section>

    <section class="faq section-light" id="duvidas" aria-labelledby="faq-title"><div class="page-width faq-layout">
      <div>${sectionHead("06", 70, `<span id="faq-title">${custom("Antes de ir,<br>tudo claro.", "Before you go,<br>everything clear.", "Antes de salir,<br>todo claro.")}</span>`)}</div>
      <div class="faq-list">${faq}</div>
    </div></section>

    <!-- Complete request: native validation, preserved input, explicit review before WhatsApp. -->
    <section class="booking section-dark" id="orcamento" aria-labelledby="booking-title"><div class="page-width booking-layout">
      <div class="booking-intro"><p class="eyebrow"><span class="chapter">07</span>${t(82)}</p><h2 id="booking-title">${t(83)}</h2><p>${t(84)}</p><a class="contact-line" href="tel:+5511988329725">(11) 98832-9725 ${i()}</a><p class="fine">${t(196)}</p><noscript><p><a class="text-link" href="https://wa.me/5511988329725">Falar diretamente no WhatsApp ${i()}</a></p></noscript></div>
      <form class="booking-form" id="booking-form"><fieldset><legend>${custom("Seu trajeto", "Your journey", "Su trayecto")}</legend><div class="fields">${fields.map(([name, type, key, attrs]) => `<label class="field">${t(key)}<input name="${name}" type="${type}" ${attrs}></label>`).join("")}${select("servico", 80)}${select("veiculo", 81)}<label class="field field-wide">${t(136)}<textarea name="detalhes" maxlength="800" rows="2"></textarea></label></div></fieldset><button class="button button-gold review-submit" type="submit">${t(137)}${i()}</button><p class="form-help">${t(138)}</p><div class="message-review" hidden tabindex="-1" role="region" aria-label="Revisão da mensagem"><h3>${custom("Sua mensagem está pronta.", "Your message is ready.", "Su mensaje está listo.")}</h3><p class="message-text"></p><a class="button button-light whatsapp-send" target="_blank" rel="noopener noreferrer">${custom("Continuar no WhatsApp", "Continue on WhatsApp", "Continuar en WhatsApp")}${i()}</a></div><p id="form-status" class="sr" role="status"></p></form>
    </div></section>
  </main>
  <footer class="site-footer page-width"><a class="brand" href="#inicio" aria-label="Voltar ao início"><img src="${data.logo}" width="908" height="246" alt="MotoristaOPS por Henrico Amaral" loading="lazy"></a><p>${t(56)}</p><a href="https://www.instagram.com/motoristaops/" target="_blank" rel="noopener noreferrer">Instagram ${i()}</a><a href="#inicio">${custom("Voltar ao topo", "Back to top", "Volver arriba")}${i("down")}</a></footer>
  <script id="source-content" type="application/json">${JSON.stringify({ copy: data.copy, selectCopy: data.selectCopy }).replaceAll("<", "\\u003c")}</script>
  <script src="app.js" defer></script>
</body>
</html>`;
fs.writeFileSync(path.join(root, "index.html"), html);

// A portable delivery opens directly from disk and needs no network or build tools.
let portable = html
  .replace(/<link rel="preload"[^>]*>/g, "")
  .replace(
    '<link rel="stylesheet" href="styles.css">',
    () =>
      `<style>\n${fs.readFileSync(path.join(root, "styles.css"), "utf8")}\n</style>`,
  )
  .replace(
    '<script src="app.js" defer></script>',
    () =>
      `<script>\n${fs.readFileSync(path.join(root, "app.js"), "utf8")}\n</script>`,
  );
const mime = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
};
portable = portable.replace(
  /assets\/[\w.-]+/g,
  (file) =>
    `data:${mime[path.extname(file)]};base64,${fs.readFileSync(path.join(root, file)).toString("base64")}`,
);
fs.writeFileSync(path.join(root, "MotoristaOPS-Premium-V05.html"), portable);
console.log(
  `Built index.html (${Buffer.byteLength(html)} bytes) and portable HTML (${Buffer.byteLength(portable)} bytes).`,
);
