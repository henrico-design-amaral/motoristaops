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
- WhatsApp flutuante visível fora do formulário e oculto enquanto `#orcamento` estiver no viewport.
- Favicon compartilhada com brasão derivado por viewport SVG não destrutiva do master mobile aprovado.
- Fallbacks editoriais V2 padronizados em `"Instrument Serif", Georgia, serif`; Instrument Sans preservada na interface.

Gates a comprovar:
- [ ] `v2/scripts/seo-check.mjs` PASS
- [ ] Workflow V2 PASS e deploy exclusivo em `/v2/`
- [ ] Workflow da landing PASS e favicon pública HTTP 200
- [ ] Landing principal e dashboard preservados
- [ ] QA visual desktop e mobile, incluindo rodapé, botão flutuante, favicon e formulário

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
- [ ] QA visual desktop em 1440, 1280, 1024 e 768 px; inspecionar hero, header, seções, contato direto, rodapé, favicon e botão WhatsApp.
- [ ] Sem erros de console/rede, overflow horizontal ou links quebrados.
- [ ] Aceite humano de voz/fotografia não se aplica a esta entrega; não há vídeo ou mídia gerada.

A V2 não deve ser marcada como publicada enquanto o workflow de deploy/cutover não terminar com `success`. Não marcar como visualmente aprovada antes da inspeção de renderização.


### Browser QA automation after the desktop cutover
After a successful V2 deployment, `.github/workflows/seo-browser-qa.yml` runs Playwright against:
- Desktop V2 at 1440, 1280, 1024 and 768 px.
- Official mobile home at 390 px using an iPhone User-Agent; it must remain the compact mobile revision, not V2.
- The `/v2/` namespace alias and all service pages.
- Root and V2 custom 404 pages.

The browser run checks canonical URLs, release markers, H1, SEO metadata, overflow, console/page errors, local Instrument Serif requests, WhatsApp visibility outside the Hero, contact CTA and footer, with automatic hiding while those areas are visible. Full-page screenshots and a JSON result are uploaded as the `motoristaops-production-browser-qa` artifact for manual inspection. Automated browser success is not human visual approval.


## 2026-12-05 — serviços e contato direto sem formulários

**Status: CI PASS — PR #185 (workflow 47543276259). QA visual e aceite humano PENDENTES; não publicado.**

Escopo exclusivo da V2 desktop:
- Seção de serviços organizada em seis categorias, faixa horizontal de seis itens, baseada na prancha de serviços recebida como referência pontual.
- Remoção dos formulários da Hero e da seção de orçamento.
- Remoção do carregamento de Google Places na V2.
- Textos da Hero centralizados e CTA principal direcionando ao WhatsApp.
- Seção de orçamento convertida em contato direto, sem campos de formulário.
- Botão flutuante oculto durante a Hero, a seção de contato e o rodapé.
- Masters oficiais de logo e favicon preservados.
- Home mobile oficial, roteador mobile, landing principal e dashboard fora do escopo.

Tipografia:
- Instrument Sans e Instrument Serif permanecem conforme a configuração V2 atualmente aprovada.
- Discover Sans não foi encontrado no repositório nem no acervo de assets consultado. Materiais externos da Discover/PULSE descrevem a família com nome semelhante como tipografia customizada da marca; a incorporação depende do arquivo licenciado e da confirmação do nome/família. Não há substituição simulada.

Gates pendentes:
- [ ] node v2/scripts/seo-check.mjs PASS
- [x] CI do PR #185 PASS — workflow 47543276259
- [ ] QA Playwright desktop PASS após preview/deploy controlado
- [ ] Inspeção visual dos estados Hero, serviços, contato, footer e botão flutuante
- [ ] Verificação de ausência de formulários e de chamadas Google Places
- [ ] Confirmação de que a home mobile oficial permanece byte-idêntica
- [ ] Arquivo/licença de Discover Sans e confirmação da aplicação tipográfica
- [ ] Aceite humano do resultado antes de qualquer publicação

Não considerar a V2 atualizada em produção nem visualmente aprovada até a evidência dos gates acima.


### Correção da referência visual — 2026-12-05
A prancha 11 anexada mostra uma faixa horizontal com seis itens, nesta ordem: Aeroportos, Rodoviárias, Litoral, Interior, Eventos e Reuniões. A composição desta revisão segue a referência: título “Serviços disponíveis”, seis ícones outline Lucide de 24 px e rótulos, com divisores finos. A composição em matriz foi descartada antes da publicação.
