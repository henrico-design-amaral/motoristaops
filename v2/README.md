# MotoristaOPS V2 — versão desktop

A V2 é a versão desktop oficial em substituição à experiência desktop V1 na rota pública `https://www.motoristaops.com.br/`. A seleção de dispositivo continua no mesmo URL: o roteador PHP entrega V2 para desktop e o HTML mobile oficial para smartphones. `/v2/` permanece como namespace de assets e endereço técnico de verificação; a página usa canonical da raiz.

## Estrutura
- `index.html`: estrutura semântica, navegação, conteúdo, contato direto por WhatsApp e metadados da versão desktop.
- `reference.css` e `motion.css`: identidade visual, layout responsivo e movimentos base.
- `assets/motion-system.css` e `assets/motion-system.js`: os cinco movimentos editoriais da V2 desktop, sem dependências externas.
- `assets/nonfleet-polish.css`: refinamentos isolados de serviços, foco e contato flutuante; não contém seletores da Frota.
- `assets/motorista-icons.js`: MotoristaIconSystem, com Lucide Icons 0.574.0, renderização estática por DOM e sem CDN.
- `content.js`: conteúdo em português, inglês e espanhol.
- `app.js`: menu, idiomas, carrosséis, movimento e controle contextual do WhatsApp flutuante.
- `assets/`: fontes locais, fotografias, logos aprovados, favicon exclusiva da V2 e mídias de interface. Google Places não é carregado na V2 atual, pois os formulários foram removidos.

## Identidade e tipografia
- Usar somente os masters aprovados `logo-main-original-4k.webp`, `logo-main-approved.webp` e `logo-mobile-approved.webp` nos contextos previstos.
- Instrument Sans é a família padrão da interface, navegação, corpo, descrições, formulários, controles, labels, counters e CTAs.
- Instrument Serif é usada nos títulos editoriais da V2 desktop: H1 da Hero, H2 das seções, H3 dos cards de serviços e títulos editoriais da Frota. O corpo e os elementos funcionais permanecem Instrument Sans.
- Esta exceção tipográfica e os novos movimentos são exclusivos da V2 desktop; a página mobile oficial e outros materiais da marca permanecem inalterados.
- Instrument Serif Regular e Italic são servidas localmente em `assets/InstrumentSerif-*.ttf`, sob SIL Open Font License 1.1. O fallback editorial é `"Instrument Serif", Georgia, serif`.
- A favicon exclusiva da V2 usa o brasão do master mobile por viewport SVG não destrutiva. A favicon compartilhada da home mobile permanece inalterada.

## Superfície V2 — 05/12/2026
- A seção `#atendimento` foi removida integralmente da V2.
- O rodapé responsivo concentra assinatura aprovada, navegação, contato, redes, links legais e identificação empresarial.
- O WhatsApp flutuante mede sobreposição real com CTAs do header/Hero, links e controles das seções não-Frota e rodapé; quando cruza uma ação, fica visualmente oculto e sai da ordem de foco do teclado. A seção Frota permanece sob alteração independente.
- O canonical, Open Graph e Schema.org apontam para a URL desktop oficial na raiz.
- Os formulários foram removidos da V2 desktop. Os CTAs de orçamento e contato abrem diretamente uma conversa no WhatsApp; a versão mobile oficial permanece separada e inalterada.

## Separação desktop/mobile
- `source/landing/scripts/mobile-router.php` mantém `/mobile/index.html` para User-Agents de smartphone.
- Para desktop, o roteador entrega `/v2/index.html` somente depois que esse arquivo existe; se não existir, mantém o HTML desktop anterior como fallback.
- O HTML mobile oficial, a favicon compartilhada, os assets mobile, o Brand Book, a landing de idiomas e o dashboard não fazem parte do deploy V2.
- O deploy publica os assets em `/v2/` e só depois atualiza o roteador. A verificação compara a resposta mobile antes/depois byte a byte.

## Verificação e publicação
- Gate SEO: `node v2/scripts/seo-check.mjs`.
- Gate estático fora da Frota: `node v2/scripts/nonfleet-quality-check.mjs`.
- Browser QA fora da Frota: `node v2/scripts/nonfleet-browser-check.mjs` (Playwright, Chromium local), incluindo inércia, máscara, Hero viva, pin de avaliações, View Transitions e reduced motion.
- Build de integridade/portabilidade: `cd motion-v06 && npm run build && npm run check`.
- CI de PR: `.github/workflows/seo-v2-ci.yml`, incluindo os gates estático e de navegador fora da Frota.
- Deploy/cutover desktop: `.github/workflows/deploy-v2-hostinger.yml`.
- A publicação só está concluída após o workflow confirmar a V2 na raiz desktop, a resposta mobile byte-idêntica e o dashboard inalterado. QA visual desktop continua sendo um gate separado.
