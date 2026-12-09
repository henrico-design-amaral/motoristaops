# MotoristaOPS V2 — versão desktop

A V2 é a versão desktop oficial em substituição à experiência desktop V1 na rota pública `https://www.motoristaops.com.br/`. A seleção de dispositivo continua no mesmo URL: o roteador PHP entrega V2 para desktop e o HTML mobile oficial para smartphones. `/v2/` permanece como namespace de assets e endereço técnico de verificação; a página usa canonical da raiz.

## Estrutura
- `index.html`: estrutura semântica, navegação, conteúdo, contato direto por WhatsApp e metadados da versão desktop.
- `reference.css` e `motion.css`: identidade visual, layout responsivo, estados e o sistema de movimento progressivo da V2.
- `assets/nonfleet-polish.css`: refinamentos isolados de serviços, foco e contato flutuante; não contém seletores da Frota.
- `assets/motorista-icons.js`: MotoristaIconSystem, com Lucide Icons 0.574.0, renderização estática por DOM e sem CDN.
- `content.js`: conteúdo em português, inglês e espanhol.
- `app.js`: menu, idiomas, carrosséis, inércia de scroll desktop, máscaras de texto, parallax da Hero, scrollytelling fixado nas avaliações, View Transitions e controle contextual do WhatsApp flutuante.
- `assets/`: fontes locais, fotografias, logos aprovados, favicon exclusiva da V2 e mídias de interface. Google Places não é carregado na V2 atual, pois os formulários foram removidos.

## Identidade e tipografia
- Usar somente os masters aprovados `logo-main-original-4k.webp`, `logo-main-approved.webp` e `logo-mobile-approved.webp` nos contextos previstos.
- Instrument Sans é a família padrão de toda a interface, navegação, corpo, títulos de seção, cards, formulários e controles.
- Exceção V2 aprovada e restrita: Instrument Serif no H1 da Hero, com primeira linha Roman e segunda linha Italic. Não usar Instrument Serif em títulos de cards, outras seções ou controles.
- Instrument Serif Regular e Italic são servidas localmente em `assets/InstrumentSerif-*.ttf`, sob SIL Open Font License 1.1. O fallback editorial é `"Instrument Serif", Georgia, serif`.
- A favicon exclusiva da V2 usa o brasão do master mobile por viewport SVG não destrutiva. A favicon compartilhada da home mobile permanece inalterada.

## Superfície V2 — 05/12/2026
- A seção `#atendimento` foi removida integralmente da V2.
- O rodapé responsivo concentra assinatura aprovada, navegação, contato, redes, links legais e identificação empresarial.
- O WhatsApp flutuante mede sobreposição real com CTAs do header/Hero, links e controles das seções não-Frota e rodapé; quando cruza uma ação, fica visualmente oculto e sai da ordem de foco do teclado. A seção Frota permanece sob alteração independente.
- O canonical, Open Graph e Schema.org apontam para a URL desktop oficial na raiz.
- Os formulários foram removidos da V2 desktop. Os CTAs de orçamento e contato abrem diretamente uma conversa no WhatsApp; a versão mobile oficial permanece separada e inalterada.

## Motion system V2 — 09/12/2026

A referência HTML enviada em 09/12 orienta estrutura e ritmo visual. Não reintroduz as seções removidas nem substitui o Visual Lock.

1. **Smooth scroll com inércia:** interpolação via requestAnimationFrame para wheel vertical em desktop a partir de 1200 CSS px e ponteiro fino. Touch, trackpad horizontal, teclado e zoom preservam comportamento nativo.
2. **Texto revelado por máscara:** clip-path progressivo no eyebrow/H1/intro da Hero, títulos das seções não-Frota e títulos dos cards de Serviços. A revelação é única e mantém o texto acessível.
3. **Foto viva na Hero:** parallax de scroll e mouse discreto na fotografia original aprovada; sem gerar ou substituir a imagem.
4. **Scrollytelling com pin:** o trilho de Avaliações fica fixado abaixo do header em desktop amplo; o progresso vertical move horizontalmente os depoimentos. O pin é desativado abaixo de 1200 px e com movimento reduzido. Frota permanece independente.
5. **View Transitions:** API nativa para troca de idioma e navegação entre documentos, com fallback quando indisponível.

Todos os movimentos respeitam `prefers-reduced-motion`. A versão mobile oficial permanece separada e byte-idêntica. Não há dependência de Lenis, GSAP, CDN ou novo pacote de runtime.

## Separação desktop/mobile
- `source/landing/scripts/mobile-router.php` mantém `/mobile/index.html` para User-Agents de smartphone.
- Para desktop, o roteador entrega `/v2/index.html` somente depois que esse arquivo existe; se não existir, mantém o HTML desktop anterior como fallback.
- O HTML mobile oficial, a favicon compartilhada, os assets mobile, o Brand Book, a landing de idiomas e o dashboard não fazem parte do deploy V2.
- O deploy publica os assets em `/v2/` e só depois atualiza o roteador. A verificação compara a resposta mobile antes/depois byte a byte.

## Verificação e publicação
- Gate SEO: `node v2/scripts/seo-check.mjs`.
- Gate estático fora da Frota: `node v2/scripts/nonfleet-quality-check.mjs`.
- Browser QA fora da Frota: `node v2/scripts/nonfleet-browser-check.mjs` (Playwright, Chromium local).
- Build de integridade/portabilidade: `cd motion-v06 && npm run build && npm run check`.
- CI de PR: `.github/workflows/seo-v2-ci.yml`, incluindo os gates estático e de navegador fora da Frota.
- Deploy/cutover desktop: `.github/workflows/deploy-v2-hostinger.yml`.
- A publicação só está concluída após o workflow confirmar a V2 na raiz desktop, a resposta mobile byte-idêntica e o dashboard inalterado. QA visual desktop continua sendo um gate separado.
