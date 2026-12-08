# MotoristaOPS — Regras operacionais para agentes

## HenricoOPS global inheritance

Este projeto herda obrigatoriamente o padrão global `henrico-design-amaral/henricoops:governance/ECOSYSTEM_DECISION_PROPAGATION_STANDARD.md`.

Toda decisão material do operador é `ecosystem-visible` e deve ser classificada pelo Orquestrador como `GLOBAL`, `DOMAIN`, `PROJECT`, `SURFACE` ou `TASK`.

- regras GLOBAL/DOMAIN aplicáveis são herdadas pela MotoristaOPS;
- regras PROJECT/SURFACE MotoristaOPS permanecem específicas e não são copiadas cegamente para outros produtos;
- todo aprendizado portátil da MotoristaOPS deve subir para HenricoOPS;
- nenhuma decisão durável pode existir apenas no chat/provider;
- regras locais podem especializar ou tornar mais estrita uma regra global, mas não enfraquecê-la silenciosamente.


## Foundation Kernel — obrigatório

Antes de qualquer execução MotoristaOPS, resolver nesta ordem operacional:

1. `foundation/KERNEL.md`;
2. `foundation/REQUEST_RESOLVER.md`;
3. `foundation/DECISION_MEMORY.md`;
4. `foundation/FAILURE_MEMORY.md`;
5. `PROJECT_PROFILE.md`;
6. `foundation/CAPABILITY_MATRIX.md` e `foundation/CONNECTOR_POLICY.md` quando houver roteamento de ferramentas;
7. fontes canônicas específicas do domínio;
8. curadoria somente quando relevante.

O pedido do operador é literal-first. Não reinterpretar restrições explícitas para caber em preferências de ferramenta. Não pedir novamente informação já resolvida no canon, no projeto, na curadoria ou em decisão anterior.

### Editorial social routing

Para qualquer nova arte social, carregar também `editorial/REFERENCE_PACK_2026-11-06.md` como referência máxima de arquitetura (13 anexos; pixels REFERENCE_ONLY), sem usar identidade, fontes, CTA ou veículo gerados presentes nos exemplos. A composição de evento protagonista integra `single_static`; não cria quarto formato. Qualquer conflito é resolvido por `SOCIAL_EDITORIAL.md` e Brand Book V2.\n\nPedidos equivalentes a criação/revisão de post ou carrossel MotoristaOPS e os gatilhos `/carrosselops` / `/postops` devem resolver `SOCIAL_EDITORIAL.md` e a skill canônica HenricoOPS `skills/motoristaops-editorial/SKILL.md`. O contexto da ocasião vem antes do repertório urbano padrão; São Paulo não é cenário automático para feriados, datas comemorativas, destinos ou campanhas temáticas.


### Editorial format lock — fail-closed

Antes de criar, adaptar, agendar ou publicar conteúdo social MotoristaOPS, resolver também:

1. `editorial/EDITORIAL_FORMAT_LOCK.json`;
2. `scripts/validate_social_editorial.py`.

Whitelist padrão:
- `single_static`;
- `seasonal_carousel_static`;
- `carousel_static`.

Qualquer outro formato exige autorização explícita do operador no pedido atual. Sem essa autorização, o executor deve retornar **REPROVADO — FORMATO FORA DO CANON** e não pode gerar fallback, agendar ou publicar.

O manifesto de publicação precisa retornar `PASS` antes de qualquer chamada ao publicador. Provider ou ferramenta não pode enfraquecer a trava.

## HenricoOPS + Brand Book V2 visual gate

For every MotoristaOPS visual request, the executor must resolve these sources before production:

1. current HenricoOPS governance;
2. `VISUAL_LOCK.json`;
3. `DESIGN.md`;
4. `design/tokens.json`;
5. `source/ICONOGRAPHY.md` when iconography is in scope;
6. exact official assets and applicable approved baseline/Pattern Master;
7. `source/landing/FLEET_PHOTOGRAPHY_STANDARD.md` whenever fleet/vehicle imagery is in scope;
8. `SOCIAL_EDITORIAL.md` when the request is a social post, carousel, seasonal/comemorative publication, campaign or other editorial content.

Brand Book V2 decisions effective 2026-09-18 are the current brand authority. Não existe Brand Book V12. Qualquer menção antiga a V12 é erro legado sem autoridade; a fonte correta é Brand Book V2.

Normal visual production requires `VISUAL_LOCK.status = READY`. Otherwise fail closed and reconcile the visual foundation first.

Any mismatch involving logo integrity, non-Instrument Sans typography, altered brand color values or stale vehicle identity is a blocking regression, not a creative variation.

### Locked brand rendering

Do not ask a free-form image/video generator to synthesize the MotoristaOPS logo, wordmark, crest, signature, final branded typography, QR code or other protected identity layer.

MotoristaOPS identity is immutable. Never redraw, recombine, recolor, approximate, crop destructively or derive a new logo/signature variant. Use only exact official variants from canonical assets. Horizontal and simplified variants are allowed only when the canonical source provides that exact asset.

Use **Instrument Sans only** across MotoristaOPS production surfaces. The lettering embedded inside an official logo/signature asset is protected artwork, not permission to typeset another family.

Brand palette values are exact and immutable: Noite #070709, Grafite #151518, Champagne #C79C5B, Champagne Sombra #947546, Marfim #F3EFE4, Pedra #A6A39E and Âmbar de Percurso #F0B44D. Light, dark and mixed compositions may combine only these exact brand tokens; never derive substitute tones, tints, shades or hue-shifted variants.

Current operational vehicle: **Omoda 5 Luxury cinza**. HB20 is historical only. Never use a generic premium sedan, an approximate Omoda or an AI-generated official vehicle as operational proof.

Use generative tooling only for explicitly unlocked photography/illustration/atmosphere. Compose locked brand layers deterministically from the official assets and tokens.

If the active renderer cannot ingest the exact official asset, do not approximate it. Split the workflow into generative media + deterministic composition. If deterministic composition is unavailable, report the output as blocked/partial instead of inventing a branded substitute.

Starting from a generic/blank template, Canva-like default aesthetic or provider-native style is not an acceptable MotoristaOPS workflow.

### Visual creation engine lock

For MotoristaOPS image creation:
- use **GPT Images inside ChatGPT** as the default and mandatory creation engine;
- do not create vector artwork;
- do not use Canva for image creation, composition or generation;
- do not switch to alternate image generators by convenience.

**Magnific** is the only admitted fallback and only as an extraordinary last resort after a concrete GPT Images limitation is documented.

Protected assets remain non-generative: logo/crest/wordmark/signature, Henrico and the Omoda 5 Luxury must use approved real assets/references when required. If the allowed route cannot preserve required fidelity, return PENDING/BLOCKED rather than switching tools or inventing a substitute.

### Final social reference and CTA lock

For MotoristaOPS social/editorial work:
- seasonal content uses the dedicated `seasonal_carousel_static` family: exactly 3 slides (opening / content / closing); do not collapse it into single_static;
- real São Paulo/destination references must remain recognizably faithful, with only subtle artistic adjustments;
- WhatsApp icon may appear only next to the phone number; action copy such as “Entre em contato” or “Reserve seu trajeto” is plain editorial text, without WhatsApp icon/button treatment;
- all future content planned before the 2026-10-28 final lock is invalid until rebuilt in the current system;
- legacy templates/artwork may exist as historical evidence but must not be used as active creative reference or fallback.

### Point of view

The passenger/service/context is the center of the brand communication. Henrico is the discreet operator behind the experience and should not become the default visual protagonist.

## Acesso direto pelo chat

Este repositório deve ser operado diretamente por agentes conectados ao GitHub sempre que o conector estiver disponível. Para mudanças normais no projeto, não pedir ao usuário para baixar ZIP, editar arquivos manualmente, subir arquivos no painel da Hostinger ou fazer upload por FTP/SFTP.

Fluxo padrão:
1. Ler o estado atual do repositório pelo conector GitHub.
2. Editar os arquivos do projeto diretamente no GitHub.
3. Criar commit com mensagem clara.
4. Deixar o GitHub Actions publicar a landing na Hostinger usando os secrets já configurados.
5. Validar o domínio público e o dashboard após o deploy.
6. Só declarar conclusão depois dos gates de produção passarem.

Se o conector GitHub falhar, ou se os secrets de deploy estiverem ausentes, reportar a falha concreta. Não assumir genericamente que não há acesso.

## Produção pública

Landing oficial: https://www.motoristaops.com.br/

Workflow principal de deploy:
`.github/workflows/deploy-landing-hostinger.yml`

O workflow usa os secrets de produção já cadastrados:
- `HOSTINGER_HOST`
- `HOSTINGER_USERNAME`
- `HOSTINGER_PASSWORD`
- `HOSTINGER_PORT`
- `HOSTINGER_PUBLIC_TARGET_DIR`

A Hostinger deve ser tratada como destino de deploy. O GitHub é a superfície de edição e versionamento.

## Dashboard — invariante crítico

Dashboard oficial: https://dashboard.motoristaops.com.br/

O dashboard deve permanecer sempre. Nunca apagar, esvaziar, substituir ou incluir o diretório do dashboard em deploys da landing.

A landing e o dashboard são superfícies isoladas. O workflow da landing pode usar somente `HOSTINGER_PUBLIC_TARGET_DIR` e nunca deve acessar o target do dashboard.

O dashboard pode ser atualizado ou validado por fluxo dedicado, mas nunca removido como consequência de mudanças na landing.

## Estratégia de mudança

Mudanças pequenas e reversíveis de texto, links, telefone, SEO ou ajustes visuais cirúrgicos podem ir diretamente para `main`, desde que o deploy possua validação pós-publicação.

Mudanças estruturais, refactors grandes, novas páginas ou alterações com risco visual/material devem preferir branch de trabalho ou ambiente `/temp`, validação visual e promoção posterior.

## Gates mínimos de produção

Após todo deploy público, validar no mínimo:
- landing HTTP 200;
- conteúdo esperado da alteração;
- assets críticos HTTP 200;
- canonical/SEO quando afetados;
- ausência de `noindex` e referências `/temp/`;
- dashboard HTTP 200 e conteúdo operacional intacto.

## Fonte visual

Não substituir silenciosamente assets aprovados por versões antigas, fallbacks ou arquivos de backup. Hero, logo, perfil e iconografia precisam usar a versão aprovada e versionada para o release corrente.

## Landing atual — decisão explícita de 2026-10-23

A landing aprovada é `source/landing/` (React + Vite, HTML pré-renderizado). Esta decisão SURFACE prevalece sobre baselines antigos de `source/parts` e `source/vehicle`. Somente Instrument Sans, mínimo de 12 CSS px; retrato original de rosto em “Quem dirige”; introduções de Serviços/Carro/Processo/FAQ alinhadas à direita. Não restaurar os CTAs removidos. O operador autorizou substituição total e remoção dos arquivos da landing antiga, sem cópia extra de backup. Não reescrever o histórico Git nem afetar dashboard, Brand System ou outras superfícies. Validar com `npm ci`, `npm run build`, `npm test` em `source/landing`, Foundation e gates públicos.
