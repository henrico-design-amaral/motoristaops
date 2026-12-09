# MotoristaOPS — DESIGN

Status: ACTIVE EXECUTION RESOLVER  
Version: Brand Book V2 / 2026-09-18  
Authority: MotoristaOPS + HenricoOPS

## Purpose

This file is the executable visual resolver for MotoristaOPS. It does not create a second brand authority. It translates the operator-approved Brand Book V2 decisions into constraints that an executor can load before producing any visual artifact.

## Authority order

1. Current explicit operator-approved decision.
2. MotoristaOPS Brand Book V2, approved decisions effective 2026-09-18.
3. This `DESIGN.md` execution map.
4. `design/tokens.json` and `VISUAL_LOCK.json`.
5. Canonical iconography contract in `source/ICONOGRAPHY.md`.
6. Approved Pattern Masters / Golden Artifacts / Golden Screens.
7. Approved task-specific references.
8. External references and provider-native defaults.

Não existe Brand Book V12. Qualquer menção antiga a V12 é erro legado e deve ser ignorada; Brand Book V2 é a autoridade de marca.

## External reference adaptation — 2026-12-04

External sources inform implementation technique only; they do not replace MotoristaOPS identity, approved copy, logo assets, typography, palette or layout decisions.

- **skills.sh / Design & UI:** use critique and polish as a final-pass checklist for hierarchy, spacing, contrast, motion, accessibility and responsive behavior.
- **getdesign.md / DESIGN.md:** use the structured method (visual intent, tokens, component states, layout and responsive rules), not another brand's visual identity. Its catalog describes independent analyses, not official source-of-truth brand systems.
- **Tesla on getdesign.md:** adapt only the useful mechanism for this project: photography-led presentation, full-viewport image and restrained interface chrome. Do not import Tesla's typography, colors or component styling.
- **21st.dev:** its component catalog is useful for discovery, but V2 is a static HTML/CSS/JS implementation. Do not introduce React/Tailwind components or new dependencies for small refinements.
- **MotionSites:** specify motion by purpose, duration, easing, interaction state and responsive behavior. Prefer subtle transitions and clear hover/focus/pressed states over decorative animation.

The 2026-12-04 V2 polish is intentionally limited to interaction feedback, form focus, navigation states and reduced-motion handling. Preserve page content, structure, identity assets and section layout.
 
## Design engineering and visual QA — 2026-12-08

These references are implementation methods, never competing brand authorities.

- **Apple Design / Emil Kowalski — Apple Design:** prioritize immediate feedback, direct manipulation, native momentum, interruptible motion and predictable boundaries. Keep the fleet rail native-scroll; do not add a spring or gesture dependency when the browser already provides the required behavior.
- **Emil Design Engineering:** make each animation earn its place; use explicit properties and restrained easing; avoid animating frequent actions or delaying keyboard interactions. Review component changes with a Before / After / Why comparison.
- **Critique and Polish (Impeccable):** critique first, identify evidence-backed issues and rank by user impact; implement only the fixes that preserve the approved visual direction; run a separate polish pass after implementation. Do not use generic redesigns.
- **MotionSites:** use examples to study timing, scroll behavior, parallax and interaction choreography. Do not copy the source site's visual identity or introduce effects that compete with the service.
- **21st.dev:** use as a component research catalogue only. V2 remains static HTML/CSS/JS; do not add React, Tailwind, component packages or new runtime dependencies for isolated refinements.

Execution and QA:
1. Resolve the approved Brand Book V2, VISUAL_LOCK.json, design/tokens.json, content and exact assets before changing the interface.
2. Record each proposed change as a specific issue, its evidence, impact and bounded fix.
3. Preserve copy, section order, official logo, photography and the approved desktop/mobile split unless the current request explicitly changes them.
4. Prefer native browser behavior and CSS; add JavaScript only for a measurable interaction need.
5. Verify desktop at 1440, 1280, 1024 and 768 CSS px; verify the official mobile surface at 430, 390 and 320 CSS px when its approved section is in scope.
6. Test keyboard/focus, touch/trackpad, interrupted scrolling, disabled boundary controls, prefers-reduced-motion, console/page errors and horizontal overflow.
7. Inspect rendered screenshots after automated checks. A passing CI run is not human visual acceptance, and a preview is not a production deployment.
## Identity and point of view

- Canonical public name: **MotoristaOPS**.
- Service/passenger/context are the center of the communication.
- Henrico is the discreet operator behind the experience, not the default visual protagonist.
- The visual system should communicate quiet service, planning, care, discretion and real operation.
- Evidence before promise. Real context before generic aspiration.
- External references may teach mechanism; they do not replace MotoristaOPS identity.

## Typography

- **Instrument Sans is the default type family across MotoristaOPS production surfaces.**
- **Approved V2 hero exception:** Instrument Serif is permitted only for the V2 hero's two-line editorial H1. Use Roman for the first line and Italic for the second line.
- Navigation, interface, body copy, forms, labels, controls and all other production text remain Instrument Sans.
- Use Regular, Medium/Semibold, Bold, ExtraBold and legitimate variants of Instrument Sans according to function and legibility.
- Avoid Light/Thin for reading text.
- Do not introduce Bebas Neue, substitute display families, provider-default fonts or any other typeface. Instrument Serif must not be used outside the approved V2 hero H1 without a separate approval.
- Lettering embedded inside an exact official logo/signature asset is protected artwork and must never be retyped or treated as an alternate font family.

## Color

Semantic palette:
- Noite `#070709` — primary dark canvas.
- Grafite `#151518` — dark surface / ink role.
- Champagne `#C79C5B` — principal brand accent.
- Champagne Sombra `#947546` — supporting accent / darker semantic role.
- Marfim `#F3EFE4` — primary light surface.
- Pedra `#A6A39E` — secondary/muted role.
- Âmbar de Percurso `#F0B44D` — route, location, pin and path semantics only.

Rules:
- Color is semantic, not decorative quota.
- The seven brand token values above are immutable.
- Light, dark and mixed compositions may combine these exact values; they may not create derived tints, shades, hue shifts, approximations or substitute brand tones.
- Champagne must not become a dominant flood color.
- Âmbar is not a generic highlight color.
- Natural colors in documentary photography/territory may remain when semantically useful; they do not redefine the brand palette.

## Grid, spacing and density

- Base spacing follows the approved 4/8 px rhythm.
- Editorial/social baseline uses a 6-column grid; approved social baseline includes 72 px outer margin and 24 px gutter where the format supports it.
- Web/responsive execution uses the approved desktop/mobile grid contracts; do not invent a new grid per page.
- Composition must preserve breathing room and one clearly dominant area.
- Avoid cramped, wall-of-cards or dashboard-like density in public brand communication.

## Logo and signature presence

Three approved presence levels:
- **L1 — Silent:** discreet signature/support.
- **L2 — Support:** visible but subordinate to the message/service.
- **L3 — Protagonist:** logo/crest is intentionally the main subject.

The task must select one level. Logo scale/position may not drift arbitrarily between artifacts.

Official identity assets are protected and immutable. If an exact asset is unavailable to the renderer, do not redraw, approximate, rebuild, recolor, destructively crop, recombine or ask a generative model to synthesize it.

Only canonical logo/signature variants may be used. Horizontal and simplified versions are valid only when the exact official asset exists for the intended application; never construct them from pieces.

## Social everyday signature

Para comunicação cotidiana/social, a assinatura padrão é somente **brasão oficial + MotoristaOPS**.

- sem estrada;
- sem “por Henrico Amaral”;
- sem “motorista particular”;
- posição inferior direita ou inferior esquerda conforme composição;
- alinhamento ao limite inferior da área segura;
- percepção alvo equivalente a um controle mobile padrão: aproximadamente 44–48 CSS px de altura na visualização de referência a 390 px de largura;
- em canvas raster, escalar proporcionalmente para preservar essa percepção; não usar 45 px brutos em 1080 px.

A assinatura é camada determinística. Nunca pedir ao gerador de imagem que a sintetize.

## Iconography

The canonical functional icon family is **Lucide Icons**, governed by `source/ICONOGRAPHY.md`.

Key invariants:
- native 24x24;
- outline/monoline;
- stroke 1.75;
- rounded caps/joins;
- fill none;
- currentColor;
- 24 px actions/metadata, 32 px services/process, 40–46 px principles/differentiators;
- Champagne on dark surfaces, Grafite on light surfaces, Âmbar only for route/location/path.

Do not mix icon packs. External brand marks remain their official marks and are not Lucide pictograms.

## Current official vehicle

- Current operational vehicle: **Omoda 5 Luxury cinza**.
- Historical HB20 references are deprecated and must not be used as current-operation evidence.
- Never substitute a generic luxury/executive vehicle.
- When the official vehicle is shown as evidence, use approved real media/assets; do not regenerate, restyle or redraw it with AI.

## Photography

- Real people, real vehicle and real service context are preferred evidence.
- Treatment principle: **correct, do not transform**.
- Do not slim, beautify, smooth or materially alter Henrico's real appearance.
- Preserve tattoos and real physical characteristics when Henrico is present.
- Avoid stock imagery replacing available real proof.
- Henrico should normally appear as part of the environment/operation rather than as the center of attention.

## Graphic language and composition

Default narrative grammar:
`situation -> idea -> service -> signature`

- One dominant area per composition.
- Hierarchy through type, contrast, spacing, framing and real imagery.
- Route/path language is restrained and semantic, not decorative telemetry.
- Avoid generic SaaS card walls, limousine/luxury clichés, cyberpunk/neon and decorative visual noise.
- A new format transforms an approved visual family; it does not restart from a blank canvas.

## Motion

Motion observes; it does not perform.
- restrained;
- short for interface feedback; one-time editorial masks may extend to 860 ms;
- supports hierarchy/continuity;
- never competes with the service/message;
- reduced-motion behavior is required when applicable.

## V2 desktop motion system — 2026-12-09

The supplied `MotoristaOPS-Hero-Scroll(20261209-134041).html` is a structural and choreography reference, not a replacement for the approved Brand Book, Visual Lock, copy, logo, photography or the desktop/mobile governance split. The existing V2 removals remain in force: do not restore `#atendimento`, forms or `#orcamento`.

The five approved motion patterns are implemented as progressive enhancement:

1. **Smooth scroll with inertia:** custom requestAnimationFrame interpolation for vertical mouse-wheel input only at 1200 CSS px and wider with a fine pointer. Wheel delta is accumulated and eased with damping 0.82 and 0.9 input scaling. The document scroll behavior is temporarily set to `auto` during interpolation and restored on completion or interruption. Touch, horizontal trackpad gestures, keyboard navigation, zoom gestures and reduced-motion remain native.
2. **Text revealed by mask:** one-time bottom-up `clip-path` reveal for the Hero eyebrow/H1/intro, non-fleet section headings and service-card titles. Reveal uses 860 ms `cubic-bezier(.23, 1, .32, 1)`, with 620 ms opacity. Text remains in the accessibility tree; keyboard use exposes all text immediately.
3. **Living Hero photograph:** the approved original photograph receives scroll parallax up to 72 px and restrained mouse parallax (maximum 10 px horizontal / 8 px vertical), with scale between 1.08 and 1.105. No generated/replaced image and no continuous decorative loop.
4. **Pinned scrollytelling:** the existing Reviews rail becomes a sticky stage below the header at 1200 CSS px and wider. Vertical scroll progress drives the native horizontal review rail; existing controls map to the same progress. The pin is disabled below 1200 CSS px and under reduced motion. Fleet markup, vehicle assets and fleet-specific motion remain outside this change.
5. **View Transitions:** use the native View Transition API for language changes and CSS cross-document navigation transitions. Feature detection is mandatory; unsupported browsers fall back to immediate content updates. No runtime dependency or CDN.

All five patterns must respect `prefers-reduced-motion`. The official mobile route remains byte-identical and does not inherit the V2 desktop implementation. The existing native horizontal rails remain usable on tablet/mobile.

Acceptance evidence: Playwright/Chromium at 1440, 1280, 1024 and 768 CSS px; wheel interruption, pointer parallax, mask visibility, pinned progress, language View Transition, reduced-motion fallback, keyboard focus, no console/page errors and no horizontal overflow. Inspect rendered screenshots at the beginning, middle and end of the pinned Reviews story before release. CI success alone is not human visual acceptance.

## Image creation engine

For MotoristaOPS image creation, the production route is locked:
- **GPT Images inside ChatGPT** is the mandatory default engine;
- no vector creation;
- no Canva creation/composition;
- no alternate image generator by convenience;
- **Magnific** is allowed only as an extraordinary last resort after a concrete GPT Images limitation is documented.

This engine rule does not weaken protected-asset rules. Logo/identity, Henrico and the official Omoda 5 Luxury remain non-generative assets.

## Branded generative media rule

MotoristaOPS is **fail-closed** for locked brand layers.

Classify output layers:
- `OFFICIAL_ASSET_REQUIRED`: logo, wordmark, crest, signature, external brand marks and protected approved imagery.
- `DETERMINISTIC_REQUIRED`: visible branded text, typography, QR codes, exact colors, grid, spacing, composition anchors, CTA/legal/commercial information.
- `GENERATIVE_ALLOWED`: only photography/illustration/atmosphere explicitly allowed by this project lock.

For image tasks, only GPT Images may generate the allowed media layer under the engine lock above. It may not generate the MotoristaOPS identity layer, Henrico or the official Omoda 5 Luxury. Video follows the separate video workflow and does not relax image/identity constraints.

If a renderer cannot consume the exact official asset, the workflow must split:
`generate allowed media -> deterministic brand composition -> brand QA`.

If deterministic composition is unavailable, return a blocked/partial result rather than an invented branded image.

## Prohibited drift

Blocked unless explicitly re-authorized:
- blank-canvas reinterpretation of MotoristaOPS;
- invented logo, wordmark, crest, vector or signature;
- approximate, derived, tinted, shaded or hue-shifted brand colors;
- mixed icon families;
- generic luxury/limousine imagery;
- cyberpunk/neon treatment;
- excessive logo repetition;
- excessive Champagne;
- unauthorized filters or gradients;
- any non-Instrument Sans typography outside the exact official identity artwork;
- stock replacing real proof;
- driver-as-hero default composition;
- provider/editor template defaults overriding this file;
- generative rendering of official brand identity.

## Channel rule

Each channel is executed natively, but the brand grammar remains constant.

For MotoristaOPS social/editorial work, `SOCIAL_EDITORIAL.md` is the canonical surface standard: one editorial system with contextual light/dark modes, Instagram-first mobile legibility, flexible composition and fixed editorial grammar.

A feed post, Story, LinkedIn document, print piece, wallpaper, landing page, dashboard or video may transform layout for its format, but may not change:
- identity assets;
- typography families/roles;
- semantic palette;
- icon family;
- core graphic language;
- protected composition hierarchy;
- approved service/passenger point of view.

## Required preflight

Resolver também `foundation/REQUEST_RESOLVER.md` e `foundation/FAILURE_MEMORY.md` antes de produzir. Uma falha conhecida não pode reaparecer como variação criativa.



Before visual production:
1. Resolve `VISUAL_LOCK.json`.
2. Resolve this `DESIGN.md`.
3. Resolve `design/tokens.json`.
4. Resolve official assets needed for the task.
5. Resolve applicable Pattern Master/baseline when one exists.
6. Confirm renderer capability for locked layers.
7. Only then produce.

If the lock is not READY, production is blocked until reconciliation.

## Acceptance

A MotoristaOPS visual artifact passes only when:
- exact brand identity is preserved;
- no locked decision was invented by the renderer;
- type and color roles match this contract;
- iconography is canonical;
- composition reflects service/passenger-first logic;
- format transformation is authorized;
- applicable visual QA passes.


## Posicionamento e catálogo executivo — 2026-11-13

Decisão explícita atual do operador: aplicar comunicação executiva mais objetiva e com menor densidade, preservando toda a identidade. Resolver `strategy/EXECUTIVE_REPOSITIONING_2026-11-13.md` antes de novos materiais comerciais.

A identidade incorporada aos arquivos de logo permanece intacta. O descritor executivo pertence ao texto editável, não a uma nova variante de marca.

Exceção aprovada e restrita ao catálogo comercial do WhatsApp: veículos reais de parceiros podem ser apresentados quando a operação parceira for identificada e houver mídia autorizada, características e disponibilidade confirmadas. A exceção não transforma esses veículos no carro de Henrico e não libera veículos genéricos/gerados em outras composições. Omoda 5 Luxury cinza continua sendo a evidência da operação própria.

Novos textos, CTA, composição da landing, imagens e peças finais continuam sujeitos à validação da nova versão. Não tratar a pesquisa de referências como aceite visual ou comprovação de conversão.


## Assinaturas simplificadas — decisão de 2026-11-14

O operador aprovou três composições-base da identidade, mantendo escudo, lettering e assinatura originais e retirando estrada e `MOTORISTA PARTICULAR`: **01 horizontal principal, 02 vertical institucional, 03 horizontal compacto**. A preferência para o header da nova landing é **03 horizontal compacto**. Também são permitidas as versões reduzidas **escudo isolado** e **escudo + MotoristaOPS**. A expressão `Chauffeur & Transporte Executivo` entra na comunicação comercial/SEO, não na composição do logo.

**Escopo da exceção explícita:** esta decisão modifica a seleção/composição das variantes e suprime os elementos citados; **não** altera o design do escudo, letras, fonte embutida, cores nem autoriza geração/reconstrução por IA. Aplicações definitivas exigem master derivado fiel, registrado em pasta oficial, QA visual e aceite antes de publicação. As composições estão aprovadas como sistema; os arquivos visuais existentes ainda requerem verificação de fidelidade técnica. Resolução e rastreabilidade: [strategy/LOGO_APPLICATIONS_2026-11-14.md](strategy/LOGO_APPLICATIONS_2026-11-14.md). Essa decisão de 14/11 supera, neste escopo estrito, a imutabilidade do lockup descrita no reposicionamento de 13/11.



## Hallmark adoption — 2026-12-04

Hallmark is a design-craft and audit reference only, not a theme or brand source. Its hierarchy, composition, responsive, accessibility and motion techniques may inform V1 and V2 where consistent with the MotoristaOPS Brand Book V2 and this file. Do not import Hallmark palettes, fonts, logos, photography, component frameworks or dependencies. Preserve approved copy, section meaning, assets, routes, forms, Google Places, consent, analytics and SEO. Instrument Sans remains the interface family; Instrument Serif is reserved exclusively for the approved two-line V2 hero H1 (Roman first line, Italic second line). The V2 hero retains the uniform 60% Noite photo veil, original photography, parallax and scroll cue.


## Current logo application decision — 2026-12-05

The current operator-approved signature rules are recorded in `strategy/BRANDKIT_DECISION_2026-12-05.md` and supersede earlier operational ambiguity about the principal/mobile lockups:

- Principal signature: exact official crest + MotoristaOPS wordmark + `POR HENRICO AMARAL` below the wordmark.
- Mobile signature: exact official crest + MotoristaOPS wordmark only; omit the endorser.
- `CHAUFFEUR & TRANSPORTE EXECUTIVO` is a separate editable commercial title, not part of the logo.
- Use the verified binary masters `v2/assets/logo-main-approved.webp` and `v2/assets/logo-mobile-approved.webp`; never reconstruct or generate identity artwork.
- No road/path, `MOTORISTA PARTICULAR`, or additional descriptor is permitted inside either lockup.

This is a bounded application decision. It does not alter the Brand Book V2 crest, wordmark geometry, palette, typography rules, social format lock, or vehicle/photo restrictions.


## Emil Kowalski skills — aplicação técnica subordinada à marca · 2026-12-08

Fonte original: [emilkowalski/skills](https://github.com/emilkowalski/skills), especialmente [apple-design/SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md). O PDF de apoio fornecido pelo operador é uma síntese; o arquivo oficial da skill é a referência técnica atual.

Aplicar somente as skills relevantes ao trabalho solicitado:
- `apple-design`: resposta imediata, manipulação direta, interrupção, física de movimento, consistência espacial, acessibilidade, tipografia e processo.
- `emil-design-eng`: acabamento e qualidade de implementação de interface.
- `gestures`: drag/swipe com rastreamento 1:1, velocidade e interrupção.
- `animation-performance`: orçamento de frames, propriedades compostas e diagnóstico de jank.
- `choreograph`: relação entre elementos que se movem em conjunto.
- `review-animations`: auditoria específica de motion.
- `break-ui`: teste com conteúdo e dimensões plausíveis de pior caso.
- `learn-taste`: transformar correções explicitamente aprovadas pelo operador em regras duráveis; não inferir gosto ou justificativas.

Contrato de uso:
1. Essas skills orientam técnica e processo; não são autoridade de identidade nem um tema visual.
2. Brand Book V2, este DESIGN.md, VISUAL_LOCK.json, design/tokens.json e fontes canônicas continuam prevalecendo.
3. Preservar Instrument Sans em toda a interface; Instrument Serif permanece restrita ao H1 da Hero V2, conforme o contrato vigente.
4. Não importar paletas, tipografia, logos, fotografias, componentes ou dependências de outros produtos.
5. A V2 continua em HTML/CSS/JS estático. Não introduzir React, Tailwind, bibliotecas de animação ou novas dependências sem necessidade demonstrada e autorização.
6. Preferir comportamento nativo do navegador quando ele já oferece manipulação direta adequada. Só criar lógica customizada de gesto quando houver benefício verificável.
7. Motion deve servir à compreensão e ao feedback, ser interrompível quando controlado por gesto, respeitar `prefers-reduced-motion` e evitar `transition: all`.
8. Em pedidos de revisão, primeiro listar achados por página/elemento, regra violada, impacto e correção proposta. Não alterar código antes do aceite, exceto quando o operador autorizar explicitamente a implementação no mesmo pedido.
9. Validar interação, responsividade, acessibilidade e desempenho nos viewports e dispositivos aplicáveis; não declarar teste em aparelho real sem tê-lo executado.

A instalação documentada pelo fornecedor é voltada a Claude Code/CLI. Neste ambiente, a skill foi consultada em sua fonte oficial e sua metodologia será aplicada; não declarar que o plugin Claude foi instalado no ChatGPT.


### Fleet photography preflight
Before selecting, generating, editing or publishing fleet-category imagery, read `source/landing/FLEET_PHOTOGRAPHY_STANDARD.md`. Verify model, generation, year/model, trim, color, image provenance and commercial usage rights. Do not use approximate or generated vehicle imagery as proof of a named model.
