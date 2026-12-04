# MotoristaOPS — implementação de SEO V1 + V2

**Data:** 2026-12-04  
**Branch:** `seo-completeness-v1-v2-2026-12-04`  
**Estado:** `IMPLEMENTED_IN_BRANCH / CI_PASS / NOT_DEPLOYED`  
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

## Pendências e limitações

1. **Nova imagem Open Graph recebida, mas ainda não versionada no GitHub.** O arquivo JPEG preparado está em 1200×630; o transporte binário para o repositório não está disponível neste runtime. Por isso, os metadados da branch continuam apontando para o asset OG existente em `/assets/og-motoristaops.jpg`. Não declarar a nova imagem publicada.
2. **Deploy não executado.** As alterações estão em branch e precisam passar pelos workflows antes de integração.
3. **Indexação real não comprovada.** Canonical, robots e sitemap tornam a página elegível, mas não comprovam inclusão no índice do Google. Search Console não foi consultado nesta execução.
4. **Console do navegador e QA visual integral não executados.** Os gates estáticos não substituem teste real em browser.
5. **Core Web Vitals/PSI/CrUX não medidos nesta execução.** O build registra tamanho dos bundles V1; a V2 tem budget por arquivo. Nenhuma melhoria de performance é declarada sem medição.
6. **Open Graph efetivo em WhatsApp/LinkedIn não foi inspecionado após deploy.** A presença do markup não garante o preview do cache das plataformas.

## Requisitos de aceite

- **CI V1: PASS** — Foundation Gate, build, SEO service pages e 50 testes da landing passaram.
- **CI V2: PASS** — sintaxe JS, SEO metadata/schema, 404 e limites de bundle passaram.
- Pós-deploy V1: HTTP 200, conteúdo, assets, canonical, sitemap, robots, ausência de noindex, dashboard intacto.
- Pós-deploy V2: HTTP 200, title/description/canonical/robots, OG/Twitter, JSON-LD, assets e 404.
- Search Console: inspecionar `/`, `/v2/` e quatro páginas de serviço; confirmar canonical selecionado, descoberta e indexação.
- Após a substituição definitiva da V1 pela V2, reconciliar canonical/sitemap e redirecionar a URL antiga conforme a arquitetura final aprovada.

## Não objetivos desta mudança

- Não remover React/Vite do processo de build da V1: o conteúdo continua pré-renderizado e o título público não expõe esses nomes.
- Não criar endereço físico, avaliações, preços, frota de parceiros ou disponibilidade não confirmados.
- Não alterar dashboard, Google Ads, orçamento de anúncios ou identidade visual.
