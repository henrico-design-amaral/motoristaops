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


## 05/12/2026 — serviços e contato direto sem formulários

**Status: DRAFT — CI PASS (PR #185, workflow 47543276259); QA visual e aceite pendentes; sem deploy.**

O candidato altera somente a V2 desktop:
- Hero com textos centralizados e CTA direto ao WhatsApp.
- Faixa horizontal de serviços com seis itens, ícones Lucide outline de 24 px e rótulos conforme a prancha anexada.
- Formulários da Hero e do orçamento removidos.
- Google Places deixa de ser carregado na V2.
- Seção de orçamento convertida em contato direto por WhatsApp e telefone.
- Masters de logo, favicon, paleta e versão mobile oficial preservados.

A tipografia Discover Sans permanece pendente por ausência do arquivo licenciado e confirmação da família. A configuração atual Instrument Sans + Instrument Serif permanece ativa até essa confirmação.

Nenhuma publicação ou cutover está autorizada por este registro. Exigir CI, QA funcional, inspeção visual, comparação da resposta mobile e aceite do operador antes do deploy.
