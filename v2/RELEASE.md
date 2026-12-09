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


**Atualização do Visual Lock — 08/12/2026:** as notas históricas desta seção sobre Instrument Serif em títulos editoriais e títulos de cards estão superadas. Instrument Serif permanece restrita ao H1 de duas linhas da Hero V2 (Roman na primeira linha, Italic na segunda). Títulos de seções, cards de serviço, FAQ, navegação, corpo e controles usam Instrument Sans. A seção Frota está sendo tratada em alteração separada e não faz parte desta correção.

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


## 08/12/2026 — refinamento técnico da V2 desktop fora da Frota

**Status: READY FOR MERGE — PR #200; CI/Playwright PASS; deploy de produção pendente.**

Escopo exclusivo: V2 desktop fora da seção `#veiculos`.

- MotoristaIconSystem estático com Lucide 0.574.0, sem CDN ou pacote de runtime.
- Oito cards de serviços com ícones semânticos oficiais, 32 px, stroke 1,75.
- Correção de atributos `target`/`rel` duplicados nos links externos dos serviços.
- Lazy loading das oito imagens dos serviços.
- Cards de serviço com radius de 12 px, sem sombra/elevacão decorativa e sem deslocamento vertical no hover.
- Grid de cinco colunas mantido; última linha centralizada em 2/3/4.
- Foco de teclado com contraste adequado em cards e FAQ.
- WhatsApp flutuante oculto quando sua caixa realmente sobrepõe CTAs do header/Hero, links e controles das seções não-Frota, e durante a presença do rodapé no viewport; estado também remove o link da ordem de foco. A seção Frota permanece excluída desta lógica.
- Nenhuma alteração no HTML da Frota, nos assets de veículos ou na home mobile oficial.

**Evidência de fonte:** auditoria estrutural em memória do snapshot do branch confirmou Frota byte a byte idêntica à `main`, oito serviços, oito imagens lazy, textos/links preservados, 31 ícones funcionais mapeados, 81 IDs de tradução cobertos e ausência de atributos duplicados.

**Evidência:** GitHub Actions run 48210389340 PASS; Playwright/Chromium PASS nos viewports 1440, 1280, 1024 e 768 CSS px. Capturas do artifact 16240158729 inspecionadas por seção. A correção do WhatsApp que cobria o último card em 1024 px está incluída e testada.

**Pendente:** merge do PR #200, deploy de produção, confirmação de assets servidos, byte-identidade mobile e QA pós-deploy. A aprovação de CI e capturas locais não equivale à publicação.


## 09/12/2026 — Hero & Scroll editorial / atualização da V2 desktop

**Status: PENDENTE — branch de implementação; CI, merge e deploy ainda não comprovados.**

A partir do HTML de referência fornecido pelo operador, foi aprovada uma exceção de hierarquia tipográfica para a V2 desktop:
- Instrument Serif: Hero H1, H2 editoriais das seções, H3 dos cards de Serviços e títulos editoriais da Frota.
- Instrument Sans: navegação, texto de apoio, descrições, captions, labels, counters, controles e CTAs.
- O HTML mobile oficial e demais materiais de marca não herdam essa exceção.

Motion implementado com APIs nativas:
1. Smooth wheel scroll com inércia em desktop com ponteiro fino; teclado e touch mantêm o comportamento nativo.
2. Revelação de títulos por máscara vertical.
3. Fotografia original da Hero com parallax sutil de scroll e ponteiro.
4. Avaliações com quadro sticky e trilho horizontal dirigido pelo scroll vertical.
5. View Transitions na navegação interna por âncoras.

Fallback responsivo: abaixo de 1200px, Avaliações retorna ao trilho horizontal nativo; abaixo de 901px, o movimento de Hero e a inércia são desativados. `prefers-reduced-motion` desativa todos os movimentos não essenciais.

**QA pendente:** executar gates estático e Playwright/Chromium, inspecionar capturas completas, testar teclado/reduced motion e confirmar que o pin não afeta a Frota. Não publicar antes de merge, deploy e QA de produção.
