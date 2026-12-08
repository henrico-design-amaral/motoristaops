# MotoristaOPS V2 oficial

Em 30/11/2026, o operador autorizou explicitamente substituir o conteúdo anterior de /v2/ pela revisão Motion V06 e considerá-la oficial. Fonte visual e funcional: motion-v06, revisão 1c4af1291cc34ccca39955bc2880b85879a52c95. A alteração se restringe a /v2/.

Publicação: https://www.motoristaops.com.br/v2/


## 05/12/2026 — refinamento público V2

**Status inicial: PENDENTE DE DEPLOY E QA.**

Escopo: remoção da seção `#atendimento` somente da V2; novo rodapé responsivo; acesso flutuante ao WhatsApp com ocultação durante o formulário; favicon compartilhada com o brasão do master mobile aprovado; fallback editorial Instrument Serif + Georgia.

A publicação depende dos gates de SEO, build, deploy da V2 e da landing, verificação dos assets e QA visual. A landing principal e o dashboard permanecem fora do escopo de alteração da V2.


## 05/12/2026 — V2 assume somente o desktop

**Status: RELEASE CANDIDATE — CI e deploy pendentes.**

O release publica os arquivos da V2 no namespace `/v2/` e, depois de validar que o documento está disponível, atualiza `/mobile/router.php` para entregar V2 aos User-Agents desktop. Smartphones continuam recebendo o arquivo oficial `/mobile/index.html`, sem alteração do HTML ou dos assets mobile. A favicon do brasão é exclusiva da V2; a favicon compartilhada permanece inalterada.

Critérios de sucesso:
1. Build portátil Motion V06 PASS, com Instrument Serif local.
2. SEO V2 PASS com canonical/OG/Schema da raiz.
3. Deploy de `/v2/` concluído antes da troca do roteador.
4. Desktop raiz idêntico a `/v2/index.html`.
5. Mobile raiz byte-idêntico antes/depois e ao `/mobile/index.html`.
6. Dashboard inalterado.
7. QA visual desktop e aceite humano pendentes até inspeção.


## 05/12/2026 — contato direto e simplificação da V2 desktop

Escopo aprovado:
- Remoção dos formulários da Hero e da seção de orçamento, com exclusão integral da seção.
- CTA centralizado na Hero e botão Fale conosco no header, ambos direcionados ao WhatsApp.
- Widget flutuante de atendimento em duas linhas, inspirado no padrão de contato da Primus e adaptado aos tokens MotoristaOPS.
- Remoção das bordas horizontais do header.
- Instrument Sans para interface/corpo e Instrument Serif para títulos editoriais.
- Serviços e frota mantêm a estrutura de oito serviços e cinco categorias do modelo anexado.
- Alteração restrita à V2 desktop; o roteador e o HTML mobile oficial não entram no escopo.

QA de produção e aceite visual devem ser registrados após execução do deploy.


## 05/12/2026 — estrutura de serviços e frota alinhada ao HTML de referência

- Serviços: oito cards em grade de cinco colunas no desktop, com trilho horizontal abaixo de 901px.
- Frota: cinco categorias em cinco colunas no desktop, com o mesmo comportamento horizontal em telas menores.
- Cards de serviço retomam imagem, símbolo, título, descrição e indicador de navegação do modelo anexado.
- Instrument Serif nos títulos dos cards; Instrument Sans no texto de apoio.
- Mobile oficial segue fora do escopo.


## QA técnico de produção — 05/12/2026

**Resultado: PASS — publicação desktop V2 verificada.**

- Deploy V2 desktop: workflow GitHub Actions concluído com sucesso.
- Browser QA de produção: PASS — execução #10; evidência arquivada no artifact `motoristaops-production-browser-qa`.
- Verificação pública: PASS — manifesto, arquivos publicados, canonical SEO, desktop root idêntico a `/v2/index.html`, assets, dashboard e roteamento mobile conferidos.
- Viewports desktop V2: 1440, 1280, 1024 e 768 px — HTTP 200, um H1, sem overflow horizontal, Instrument Serif carregada, zero erros de console e de página.
- Mobile oficial: 390 px — HTTP 200, sem overflow, zero erros; HTML conferido byte a byte com `mobile/index.html`.
- Serviços e frota: 8 serviços e 5 categorias; cinco colunas acima de 900 px e trilho horizontal até 900 px.
- Formulários: zero elementos `form`; seção `#orcamento` e referências internas removidas da V2 desktop.
- CTAs: Hero, header e cards direcionam ao WhatsApp com mensagens contextuais.
- Inspeção visual: capturas de 1440, 1024 e 768 px revisadas.

**Limite de validação:** o texto “Atendimento 24 horas” foi publicado conforme solicitação. A QA técnica verifica presença e funcionamento do link, não a capacidade operacional de responder ou prestar serviço durante todas as 24 horas. Essa disponibilidade deve corresponder à operação real.

**Aceite humano final:** conteúdo e promessa de atendimento 24 horas permanecem sujeitos à confirmação operacional do responsável pela marca.


## 08/12/2026 — revisão da seção Frota desktop + mobile

**Status: PREVIEW IMPLEMENTADO — QA TÉCNICO PASS; PENDENTE DE FOTOGRAFIAS AUTORIZADAS E ACEITE VISUAL FINAL DOS CARDS.**

- Dez categorias na ordem aprovada, com referências de modelo e textos revisados.
- Desktop V2: carrossel horizontal nativo, quatro posições visíveis conforme viewport, botões acessíveis, contador, teclado e navegação interrompível.
- Mobile oficial: trilho próprio com um card principal por avanço, controles, contador, rolagem nativa e adaptação ao viewport.
- Instrument Sans, tokens exatos, hierarquia e espaçamento alinhados ao `DESIGN.md`.
- Movimento curto, nativo, com inércia, snap em proximidade, resposta imediata dos controles e suporte a movimento reduzido.
- Minivan, van, ônibus e helicóptero preservados.
- As seis fotografias específicas permanecem placeholders no branch de revisão. Nenhuma imagem genérica ou gerada por IA foi usada para representar os modelos.
- O marcador global mobile permanece `mobile-oficial-2026-11-21`; a revisão da seção é `fleet-2026-12-08`.
- Os workflows desktop e mobile executam `scripts/fleet-release-gate.mjs`; a publicação falha enquanto as seis imagens não tiverem origem, autorização, dimensão e SHA-256 verificados.
- QA de Chromium em desktop/mobile executado com PASS; capturas inspecionadas. A aceitação visual final dos cards depende das seis fotografias autorizadas.


## QA de preview — 08/12/2026

**Resultado: PASS técnico e inspeção visual da estrutura; PENDENTE aceite final de fotografia e publicação.**

- Commit validado: `60224150939ed8b34dddbc36927e92a9e813e5fe`.
- GitHub Actions: Foundation Gate, Validate MotoristaOPS landing, SEO service pages, Editorial Format Lock e V2 desktop/mobile fleet preview — todos PASS.
- Browser QA Chromium: 1440, 1280, 1024 e 768 px no desktop; 320, 390 e 430 px no mobile oficial; aliases V2 e quatro rotas de serviço também conferidos.
- Rotas testadas: HTTP 200; um H1; sem overflow horizontal; Instrument Serif local carregada; zero erros de console e de página; custom 404 com noindex; OG image HTTP 200.
- Frota: dez categorias na ordem aprovada; controles avançaram de 01 para 03 e retornaram a 01; carrossel nativo e contador funcionais; quatro imagens preservadas carregaram com texto alternativo; seis placeholders somente nos cards específicos pendentes.
- A QA rejeita cookies opcionais apenas no contexto isolado de captura, para que o painel fixo de privacidade não cubra os controles nos screenshots. Nenhuma autorização de Analytics é concedida.
- Capturas e `browser-qa.json` arquivados no artifact `motoristaops-fleet-preview-qa`, workflow run `48178472859`.
- Inspeção visual manual das capturas desktop/mobile confirmou o reflow e a legibilidade estrutural. As seis fotografias ausentes impedem aceite visual final dos cards e release.

**Limite:** este resultado valida o branch/preview local do CI. Não comprova deploy em produção nem substitui o aceite humano das seis fotografias finais.
