## Current production status — 2026-12-05

**V2 is deployed and indexable.** The older noindex observation below is a historical preview snapshot and is superseded.

- Deploy workflow: `47455641160` — success.
- `https://www.motoristaops.com.br/v2/`: HTTP 200, self canonical `/v2/`, `index,follow`, unique title/H1, Open Graph/Twitter and Schema.org graph including `Organization`, `Person`, `WebSite`, `WebPage`, `Service` and `ImageObject`.
- OG image: `https://www.motoristaops.com.br/assets/og-motoristaops-2026-12.jpg`, HTTP 200.
- Sitemap root includes `/v2/`.
- `https://www.motoristaops.com.br/v2/404-release-check/`: HTTP 404 with custom page and `noindex,follow`.
- Deployment verification confirmed the homepage and dashboard remained unchanged by the isolated V2 upload.
- Search Console indexation is not verified. Eligibility via robots/canonical/sitemap is not proof of actual Google indexing.
- Production Playwright QA workflow `47458034763` passed: V2 desktop and mobile each returned HTTP 200, one H1, no horizontal overflow, zero console errors and zero page errors. Four service pages and both custom 404 routes also passed. This is functional/responsive QA at 390 px and 1440 px, not a full manual visual review.

# V2 QA

Status: **HISTORICAL SNAPSHOT — superseded by Current production status above**

- Visual authority: `assets/motoristaops-v2-reference.png`.
- Native comparison viewport: 1086 × 1448.
- Source and rendered composition: identical visible raster at native size.
- CI source lock: SHA-256 `BC85DEA5D68EF5959A28A9ECCDD6494919E7AD69D3E41C5D14E594DF2FDD19A1` and dimensions 1086 × 1448.
- Public CDN pixel check: PSNR `average:inf`; Hostinger's lossless metadata rewrite does not alter any pixel.
- HTML visible drift: none in the initial state.
- Navigation anchors: tested.
- Form fields: tested locally.
- Console errors: historical result for the earlier preview snapshot only; not a current production browser-console result.
- Public validation: PASS in workflow run `43663091601`.
- `https://www.motoristaops.com.br/v2/`: historical preview response with `noindex,nofollow,noarchive`; this directive has been removed from the current production V2.
- `https://www.motoristaops.com.br/`: HTTP 200 and unchanged by the isolated V2 deploy.
- `https://dashboard.motoristaops.com.br/`: HTTP 200 and isolated from the V2 deploy.

Evidence:

- `qa/literal-reference-1086x1448.png`
- `qa/comparison-literal-1086x1448.png`
- `../design-qa.md`


## 2026-12-05 — refinamento da superfície V2

**Status: PENDENTE — alterações preparadas no branch; deploy e QA ainda não comprovados.**

Escopo:
- Remoção de `#atendimento` somente da V2 e remoção da âncora correspondente no rodapé.
- Rodapé responsivo inspirado na landing principal, com assinatura aprovada, navegação válida, telefone, WhatsApp, Google, Instagram, TikTok, links legais e identificação empresarial.
- WhatsApp flutuante visível quando não há sobreposição e oculto quando cruza CTAs do header/Hero, cards de serviço, controles de avaliações/FAQ ou rodapé; o estado oculto também remove o link da ordem de foco. Frota permanece excluída.
- Favicon compartilhada com brasão derivado por viewport SVG não destrutiva do master mobile aprovado.
- Instrument Serif restrita ao H1 da Hero V2; Instrument Sans preservada em títulos de seção, cards, navegação, corpo e controles.

Gates a comprovar:
- [ ] `v2/scripts/seo-check.mjs` PASS
- [ ] Workflow V2 PASS e deploy exclusivo em `/v2/`
- [ ] Workflow da landing PASS e favicon pública HTTP 200
- [ ] Landing principal e dashboard preservados
- [ ] QA visual desktop e mobile, incluindo header, Hero, serviços, avaliações, FAQ, rodapé, favicon e botão flutuante

Não marcar como publicado ou aprovado antes das evidências acima.


## 2026-12-05 — cutover desktop V2

**Status: RELEASE CANDIDATE — aguardando CI, deploy e QA visual.**

### Escopo
- V2 assume a resposta desktop de `https://www.motoristaops.com.br/`.
- `/v2/` continua sendo o namespace de arquivos e verificação; canonical, OG URL e Schema.org apontam para a raiz.
- O roteador PHP seleciona V2 para desktop e mantém `/mobile/index.html` para smartphones.
- A favicon do brasão é exclusiva de V2 em `/v2/assets/favicon.svg`; a favicon compartilhada da home mobile permanece intacta.
- Instrument Serif Regular/Italic local, com licença OFL 1.1, sem dependência de Google Fonts.

### Gates obrigatórios
- [ ] Motion V06 `npm run build && npm run check` PASS, sem stylesheet ou script externo no HTML portátil.
- [ ] V2 SEO gate PASS: canonical raiz, release marker, JSON-LD, links, favicon local, fonts locais, uma H1 e ausência de `#atendimento`.
- [ ] Router PHP: desktop aponta para `/v2/index.html`; smartphone continua apontando para `/mobile/index.html`.
- [ ] Deploy V2: assets publicados primeiro, roteador atualizado depois.
- [ ] Resposta desktop da raiz idêntica a `/v2/index.html`.
- [ ] Resposta mobile da raiz byte-idêntica antes/depois e ao `mobile/index.html`.
- [ ] Dashboard byte-idêntico antes/depois.
- [ ] QA visual desktop em 1440, 1280, 1024 e 768 px; inspecionar hero, header, serviços, avaliações, FAQ, rodapé, favicon e botão WhatsApp.
- [ ] Sem erros de console/rede, overflow horizontal ou links quebrados.
- [ ] Aceite humano de voz/fotografia não se aplica a esta entrega; não há vídeo ou mídia gerada.

A V2 não deve ser marcada como publicada enquanto o workflow de deploy/cutover não terminar com `success`. Não marcar como visualmente aprovada antes da inspeção de renderização.


### Browser QA automation after the desktop cutover
After a successful V2 deployment, `.github/workflows/seo-browser-qa.yml` runs Playwright against:
- Desktop V2 at 1440, 1280, 1024 and 768 px.
- Official mobile home at 390 px using an iPhone User-Agent; it must remain the compact mobile revision, not V2.
- The `/v2/` namespace alias and all service pages.
- Root and V2 custom 404 pages.

The browser run checks canonical URLs, release markers, H1, SEO metadata, overflow, console/page errors, local Instrument Serif requests, WhatsApp visibility between contact areas and automatic hiding on actual overlap with the Hero CTA, header contact CTA or footer; hidden state must set `aria-hidden=true` and `tabIndex=-1`. Full-page screenshots and a JSON result are uploaded as the `motoristaops-production-browser-qa` artifact for manual inspection. Automated browser success is not human visual approval.


## Reconciliação de autoridade tipográfica

O Brand Book V2 aprovado (decisões efetivas em 18/09/2026) contém referência histórica a Bebas Neue para chamadas editoriais. O Visual Lock operacional 2.5.1 (revisado em 06/11/2026) e o `DESIGN.md` atualizado em 08/12/2026 proíbem Bebas Neue e restringem Instrument Serif ao H1 de duas linhas da Hero V2. A implementação deste PR segue o lock operacional vigente: Instrument Sans em todos os demais títulos, cards, navegação, corpo e controles. O arquivo-fonte do Brand Book não foi alterado; a divergência permanece registrada para futura consolidação documental.

## 2026-12-08 — V2 desktop fora da Frota / PR #200

**Status: READY FOR MERGE — CI e browser QA aprovados; deploy de produção pendente.**

- Branch: `fix/v2-nonfleet-quality-20261208`.
- PR: https://github.com/henrico-design-amaral/motoristaops/pull/200
- Escopo alterado: `.github/workflows/seo-v2-ci.yml`, `source/ICONOGRAPHY.md`, `v2/assets/motorista-icons.js`, `v2/assets/nonfleet-polish.css`, `v2/index.html`, `v2/app.js`, `v2/scripts/nonfleet-quality-check.mjs` e `v2/scripts/nonfleet-browser-check.mjs`.
- Frota: o bloco `#veiculos` foi comparado entre branch e `main`; conteúdo idêntico (16.721 caracteres).
- Mobile: nenhum arquivo da home mobile oficial, assets mobile ou roteador foi alterado.
- Auditoria estrutural do snapshot: PASS — oito cards de serviço; oito imagens com lazy loading; 31 ícones funcionais semânticos; uma marca WhatsApp preservada; 81 IDs de tradução com conteúdo PT/EN/ES; textos, links e fontes das imagens de serviços preservados; zero atributos `target`/`rel` duplicados.
- Contraste calculado: Grafite/Marfim 15,86:1; Champagne Sombra/Marfim 3,74:1. O primeiro excede WCAG AA para texto normal; o segundo excede 3:1 para elementos não textuais.
- GitHub Actions: **PASS** — run [48210389340](https://github.com/henrico-design-amaral/motoristaops/actions/runs/48210389340). Gate estático e Playwright/Chromium concluídos com sucesso.
- Viewports verificados: 1440, 1280, 1024 e 768 CSS px. Sem overflow horizontal; Instrument Sans nas seções/cards; Instrument Serif apenas na Hero; 31 ícones funcionais renderizados; oito imagens de serviço carregadas; foco de teclado e reduced motion aprovados.
- Capturas do run: artifact **16240158729** (`motoristaops-v2-nonfleet-visual-qa`). Inspeção visual realizada em header, Hero, Serviços, Avaliações, FAQ, rodapé e grades de serviços em 1024/768 px.
- Achado visual corrigido: a primeira captura de 1024 px mostrou o WhatsApp flutuante sobre o CTA do último card de serviço. O controlador passou a medir sobreposição real com links/controles não-Frota e o teste agora exige ocultação nesse caso. A captura final confirma o CTA do card desobstruído.
- Deploy de produção e QA pós-deploy: PENDENTES.
- Não declarar release aprovado ou publicado antes dos gates e da verificação de produção.



## 2026-12-09 — V2 editorial typography & motion / PR pending

**Status: PENDENTE — implementação no branch; CI, inspeção final de capturas, merge e deploy ainda não concluídos.**

Fonte de referência: `MotoristaOPS-Hero-Scroll(20261209-134041).html`, fornecido pelo operador. O anexo foi usado como referência de hierarquia e estrutura, não como substituto de conteúdo, marca ou assets aprovados.

- Visual Lock atualizado para a exceção tipográfica da V2 desktop: Instrument Serif em H1 Hero, H2 editoriais, H3 de Serviços e títulos editoriais da Frota; Instrument Sans em navegação, textos de apoio, labels, controles, CTAs e dados.
- Não houve alteração nos masters de logo, fotos aprovadas, conteúdo comercial, rotas ou HTML mobile oficial.
- Implementados em HTML/CSS/JS nativos: smooth wheel scroll com inércia (desktop fine-pointer), texto por máscara, parallax sutil da fotografia original da Hero, scrollytelling com pin horizontal nas avaliações e View Transitions para navegação interna.
- Fallback: tablet usa trilho horizontal nativo nas avaliações; mobile oficial permanece fora do escopo; `prefers-reduced-motion` desativa inércia, parallax, pin e transições.
- Frota: HTML, imagens e conteúdo preservados; o novo pin está limitado a Avaliações e o reveal de texto não seleciona elementos da Frota.
- QA planejado: 1440/1280 px com pin/inércia; 1024/768 px com fallback; teclado, touch, reduced motion, console, erros de rede, overflow e screenshots por seção.
