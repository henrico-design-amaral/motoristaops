# MotoristaOPS — decisão de refinamento da superfície pública V2
Data: 2026-12-05
Projeto: MotoristaOPS
Autoridade: solicitação explícita do operador
Estado: OPERATOR_REQUESTED / implementação em validação
Escopo: somente a versão desktop V2 em preview isolado em /v2/. A home mobile oficial em /mobile/router.php permanece integralmente inalterada.
Não altera o Brand Book V2, tokens, masters de logo, conteúdo da home mobile ou operação do formulário. Canonical, Open Graph e Schema.org da V2 são ajustados somente para identificar a rota raiz como a URL desktop oficial.

## Decisões solicitadas e aplicadas no branch
1. Remover integralmente a seção `#atendimento` de `/v2/`. A seção equivalente da landing principal permanece inalterada. Remover também o link de rodapé que apontava para a âncora retirada.
2. Padronizar as declarações editoriais ativas de V2 para `"Instrument Serif", Georgia, serif`. A varredura das CSS de produção não encontrou `Cormorant Garamond` ou `Garamond` ativos; o trabalho ajusta o fallback das declarações Instrument Serif existentes. Instrument Sans permanece nos textos, navegação, formulários e controles.
3. Exibir o acesso flutuante ao WhatsApp na V2, com rótulo em desktop e ícone em mobile. Ocultá-lo enquanto a seção `#orcamento` estiver visível, para não competir com o formulário.
4. Substituir o rodapé básico da V2 por uma estrutura responsiva inspirada no rodapé público da landing principal: assinatura aprovada, slogan, categoria e região, navegação para âncoras existentes, telefone, WhatsApp, Google, Instagram, TikTok, links legais, identificação empresarial e crédito.
5. Usar o brasão como favicon exclusivo da V2. A aplicação mostra somente a área do brasão contida no master oficial `v2/assets/logo-mobile-approved.webp` (Git blob SHA `36ca9cfadcfb8ad34ed358b229624ab9c043aca1`) por meio de uma viewport SVG não destrutiva. O master permanece intacto. A nova aplicação foi autorizada explicitamente pelo operador nesta solicitação. A favicon original compartilhada pela home mobile e pela V1 permanece inalterada.

## Invariantes preservados
- Assinaturas principais e mobile continuam sendo os masters binários aprovados.
- Nenhum brasão, lettering, veículo ou retrato foi redesenhado ou gerado.
- Paleta oficial e Instrument Sans permanecem inalteradas.
- Google Places, formulário, navegação principal, hero e imagens permanecem fora do escopo de alteração. Canonical, Open Graph e Schema.org são atualizados apenas para apontar à raiz desktop; não há mudança de oferta ou claims.
- A landing principal e a home mobile oficial permanecem inalteradas nesta etapa; somente a V2 desktop recebe as mudanças.

## Validação exigida
- `v2/scripts/seo-check.mjs`: ausência da seção e âncora, favicon, footer, links legais, WhatsApp, fallback tipográfico e preservação dos gates existentes.
- Workflow V2: build, SEO gate, upload exclusivo em `/v2/`, verificação dos assets e confirmação de que landing principal, home mobile oficial e dashboard não foram alterados.
- A landing principal e a home mobile não integram o deploy desta etapa.
- QA visual da V2 em desktop e inspeção dos links. O cutover da V2 para a rota `/` será etapa separada após aceite, mantendo `/mobile/router.php` e o HTML mobile byte a byte. Sem evidência de execução, publicação ou inspeção, manter PENDENTE.

Esta decisão registra uma aplicação específica de superfície. Não cria uma regra tipográfica global nem altera o sistema de identidade.
