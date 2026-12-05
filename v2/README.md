# MotoristaOPS V2 — landing pública

A V2 é a versão desktop em desenvolvimento, publicada como preview isolado em `https://www.motoristaops.com.br/v2/`. Após aceite e cutover, deverá substituir a experiência desktop V1 na rota `/`, sem substituir a home mobile oficial.

## Estrutura
- `index.html`: estrutura semântica, navegação, conteúdo, formulário e metadados.
- `reference.css` e `motion.css`: identidade visual, layout responsivo, estados e movimento.
- `content.js`: conteúdo em português, inglês e espanhol.
- `app.js`: menu, idiomas, formulários, carrosséis, motion e interações.
- `assets/`: fontes, fotografias, logos aprovados e integração Google Places.

## Identidade e tipografia
- Usar somente os masters aprovados `logo-main-approved.webp` e `logo-mobile-approved.webp`.
- Instrument Sans permanece na interface, navegação, corpo, formulários e controles.
- As declarações editoriais Instrument Serif usam `"Instrument Serif", Georgia, serif`.
- A favicon exclusiva da V2 usa o brasão do master mobile por viewport SVG; o arquivo-fonte não é alterado e a home mobile oficial continua usando sua favicon original.

## Superfície V2 — 05/12/2026
- A seção `#atendimento` foi removida somente da V2.
- O rodapé passou a concentrar navegação válida, contato, redes, links legais e identificação empresarial.
- O WhatsApp flutuante fica oculto enquanto o formulário de orçamento está visível.
- A landing principal e o dashboard continuam fora do escopo do deploy V2.

## Verificação e publicação
- Gate local/CI: `node v2/scripts/seo-check.mjs`.
- Deploy: `.github/workflows/deploy-v2-hostinger.yml`.
- O workflow publica exclusivamente em `/v2/`, verifica os assets e compara a landing principal e o dashboard antes/depois.
- Evidência de publicação e QA visual deve ser registrada em `QA.md`. Elegibilidade para indexação não comprova indexação efetiva.
