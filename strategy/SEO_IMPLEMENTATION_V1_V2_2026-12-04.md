# MotoristaOPS — implementação de SEO V1 + V2

**Data:** 2026-12-04  
**Branch de implementação:** `seo-completeness-v1-v2-2026-12-04`  
**Deploy V1:** GitHub Actions run `47457540124` — success  
**Deploy V2:** GitHub Actions run `47457134040` — success  
**Browser QA:** GitHub Actions run `47458034763` — success  
**Estado:** `DEPLOYED_V1_V2 / CI_PASS / PRODUCTION_HTTP_AND_BROWSER_VERIFIED`  
**Escopo:** `https://www.motoristaops.com.br/` e `https://www.motoristaops.com.br/v2/`

## Decisão de arquitetura

- V1 continua como homepage principal em produção.
- V2 é a nova homepage em desenvolvimento e permanece acessível/indexável durante a transição.
- V1 e V2 declaram canonical próprio.
- O sitemap da V1 passa a incluir `/v2/` enquanto a V2 permanecer publicamente indexável.
- Nenhuma alteração no dashboard ou no orçamento de mídia foi incluída.

## Implementado na branch

### SEO técnico e metadados
- V2 recebeu title e meta description específicos, canonical próprio, robots, Googlebot e Bingbot.
- V2 recebeu Open Graph e Twitter Cards completos, com URL social canônica e dimensões declaradas.
- A versão mobile da V1 recebeu os mesmos grupos de metadados sociais, canonical e JSON-LD da superfície desktop.
- A V1 mantém HTML pré-renderizado no build; a V2 permanece HTML estático.
- Sitemap gerado pela V1 inclui a V2.
- V1 e V2 têm páginas 404 próprias com `noindex,follow`, links úteis e roteamento por `ErrorDocument`.

### Entidades e dados estruturados
- Grafo público harmonizado em torno de `Organization`, `Person`, `WebSite`, `WebPage` e `Service`.
- `sameAs` inclui Instagram, TikTok e perfil público do Google Maps.
- Páginas de serviço usam `Organization` como prestador e incluem `Person`/fundador e `WebSite`.
- Endereço residencial/cadastral foi removido do JSON-LD das páginas de serviço. A marca atua por área de atendimento; não foi inventado endereço de loja ou ponto aberto ao público.
- Não foi usado `LocalBusiness` com endereço fictício ou não público.

### Descoberta e links internos
- V1 desktop ganhou links contextuais para as quatro páginas de serviço já existentes.
- V1 mobile ganhou uma navegação adicional para essas mesmas páginas, importante porque o site serve HTML mobile a user agents móveis.
- V2 ganhou links internos diretos para transfer de aeroportos, transporte corporativo, motorista por hora e transporte para eventos.
- As páginas de serviço mantêm seus crosslinks e BreadcrumbList.

### Qualidade técnica e gates
- Vite está configurado explicitamente sem source maps públicos.
- O build V1 falha se detectar arquivos `.map` e registra bytes totais de JavaScript.
- Novo teste V1 cobre metadados desktop/mobile, canonical, robots, JSON-LD, links internos, sitemap e 404.
- Novo `v2/scripts/seo-check.mjs` valida title, description, canonical, indexabilidade, H1 único, OG/Twitter, JSON-LD, links internos, ausência de placeholder e source maps, além de budgets individuais de JS.
- Novo workflow `seo-v2-ci.yml` executa essas verificações em pull requests.
- `seo-pages-ci.yml` foi ajustado para permitir alterações apenas no head/JSON-LD da homepage, mantendo bloqueio de alterações de layout/estilo nessa rota.

## Validação em produção

- V1 e V2 respondem HTTP 200 com title, canonical, robots, H1 único e OG/Twitter apontando para `https://www.motoristaops.com.br/assets/og-motoristaops-2026-12.jpg`.
- As quatro páginas de serviço respondem HTTP 200, cada uma com title, canonical próprio, `index,follow`, OG image e um H1.
- `/robots.txt` responde HTTP 200 e declara `Allow: /` e o sitemap.
- `/sitemap.xml` responde HTTP 200 e lista as três homepages linguísticas, quatro páginas de serviço, três páginas legais e `/v2/`.
- Rotas inexistentes nas duas superfícies respondem HTTP 404 com a página personalizada e `noindex,follow`.
- O JPEG OG aprovado (1200×630; 165.515 bytes; SHA-256 `cebd5650b996838486be14e08a6b8904f814d2de02cfbe9f9b8ab7608aefdb43`) é obtido da origem de armazenamento público Floot durante o build, verificado por SHA-256 e publicado sob o domínio MotoristaOPS. Hostinger negocia JPEG ou WebP conforme o cabeçalho Accept; por isso foi removido o `og:image:type` fixo. O URL público de origem é uma dependência de build e deve permanecer disponível.
- V1: Foundation Gate e 52 testes passaram. A verificação de produção confirmou 58 arquivos publicados byte a byte, SEO/canonical, remoção dos assets antigos e marcadores do dashboard intactos. O bundle JavaScript total medido no build foi 325.522 bytes em cinco arquivos; maior arquivo: 298.960 bytes.
- V2: workflow de publicação passou com verificação dos metadados, JSON-LD, imagem OG first-party, assets e homepage/dashboard inalterados.
- Browser QA real com Playwright: V1 desktop, V1 mobile (iPhone UA), V2 desktop, V2 mobile e quatro páginas de serviço passaram. Todos responderam HTTP 200, cada página teve exatamente um H1, sem overflow horizontal (scrollWidth igual à viewport) e com **zero erros de console e zero page errors**.
- Browser QA confirmou as páginas 404 V1 e V2 com HTTP 404 e `noindex,follow`, e imagem OG com HTTP 200 (`image/webp` negociado pelo servidor).
- O QA encontrou e levou à correção um MIME inadequado nas ES modules da V1 mobile; o `.htaccess` agora declara `text/javascript` para `.js` e `.mjs`. A reexecução de Playwright passou com zero erros.

## Pendências e limitações

1. **Indexação real não comprovada.** Canonical, robots e sitemap tornam as páginas elegíveis, mas não comprovam inclusão no índice do Google. A busca pública `site:motoristaops.com.br` não retornou resultados nesta verificação; isso não substitui o relatório Pages/URL Inspection do Search Console. O conector Search Console do Windsor.ai não está conectado: o plano Free atingiu o limite de uma conta, atualmente ocupado pelo Instagram. Não removi essa conexão nem alterei o plano.
2. **QA visual integral não executado.** O browser QA funcional e de console passou em 390 px e 1440 px, mas não substitui revisão visual manual de todas as seções, dispositivos e navegadores.
3. **Core Web Vitals/PSI/CrUX não medidos nesta execução.** O tamanho de bundle é baseline de build, não uma métrica de experiência de campo.
4. **Preview real em WhatsApp/LinkedIn não foi inspecionado após deploy.** O markup e o asset foram confirmados, mas cache e renderização final dos aplicativos precisam de validação externa.

## Requisitos de aceite

- **CI V1: PASS** — Foundation Gate, build, 52 testes e verificação de 58 arquivos publicados.
- **CI V2: PASS** — sintaxe JS, SEO metadata/schema, 404 e limites de bundle.
- **Deploy V1: PASS** — run `47456551963`.
- **Deploy V2: PASS** — run `47455641160`.
- **HTTP/SEO: PASS** — páginas, sitemap, robots, imagem OG e 404 confirmados em produção.
- **Ainda necessário:** Search Console para confirmar canonical escolhido e indexação real; PSI/CrUX para Core Web Vitals; teste visual/console em navegador real; preview social em WhatsApp/LinkedIn.
- Após a substituição definitiva da V1 pela V2, reconciliar canonical/sitemap e redirecionar a URL antiga conforme a arquitetura final aprovada.

## Não objetivos desta mudança

- Não remover React/Vite do processo de build da V1: o conteúdo continua pré-renderizado e o título público não expõe esses nomes.
- Não criar endereço físico, avaliações, preços, frota de parceiros ou disponibilidade não confirmados.
- Não alterar dashboard, Google Ads, orçamento de anúncios ou identidade visual.
