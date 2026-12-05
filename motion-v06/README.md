# MotoristaOPS — Motion V06

Revisão baseada no HTML V04 enviado pelo operador. Mantém composição, fotografias, cartões e superfícies claras do anexo. A V05 não é a referência visual desta versão.

Prévia isolada: https://www.motoristaops.com.br/motion-v06/

## Edição e geração

- `template.html`: estrutura semântica e conteúdo inicial.
- `reference.css`: estilos do anexo V04, preservados na ordem original.
- `motion.css`: ajustes solicitados de leitura, grades, hero e movimento.
- `content.js`: textos em português, inglês e espanhol.
- `app.js`: navegação, formulários, carrossel, entrada das seções e parallax.
- `assets/`: fontes e imagens exatas extraídas do anexo; hashes em `SOURCE.json`.

Com Node.js instalado, `npm run build` gera `index.html` e `MotoristaOPS-Motion-V06.html`. O segundo arquivo contém todas as imagens, fontes, estilos e comportamentos e pode ser aberto sem servidor. `npm run check` verifica a integridade básica da entrega. Nenhuma dependência de execução externa ou instalação de pacote é necessária. Para desenvolvimento: `npm run dev`, porta 4186.

## Decisões desta superfície — 29/11/2026

O operador definiu Instrument Sans como família de toda a interface e Instrument Serif exclusivamente para o H1 editorial de duas linhas da hero V2: primeira linha Roman, segunda Italic. Essa decisão substitui a referência anterior a Cormorant Garamond; a fonte antiga permanece apenas como asset histórico não utilizado.

Serviços e frota usam grades com todos os cartões disponíveis na página. O carrossel nativo de avaliações mantém o comportamento aprovado, sem reprodução automática. Dúvidas seguem em duas colunas no computador, com formulário claro em seção independente. O retrato e a composição discreta de atendimento permanecem os do anexo.

As transições usam entrada suave de 24px e opacidade; o fundo da hero e o das avaliações se deslocam discretamente com a rolagem. A rolagem nativa é mantida. A preferência por movimento reduzido desativa parallax, entradas e transições, inclusive quando alterada durante a visita.

## Imagens e limites reais

A hero foi mantida no PNG original de 1672 × 941 e as fotografias de serviço em 1536 × 1024, sem recompressão. Os cinco arquivos de frota disponíveis no anexo têm apenas 282 × 141. Não foram encontrados originais maiores nos assets locais do projeto. Esses cartões preservam os arquivos existentes; uma melhoria real de definição depende de novas fotografias em resolução maior. As imagens de categorias continuam identificadas como referência, com disponibilidade confirmada no atendimento.

## Validação e publicação

Evidências em `qa/` e `QA.json`. Verificados no navegador: desktop 1440px, tablet 768px e celulares 390px/320px; grades, menu, idiomas, FAQ, carrossel, transferência de dados e revisão do orçamento. O link para WhatsApp foi conferido sem enviar mensagem. A versão independente carregou todos os 18 elementos de imagem, sem arquivo externo e sem erro de console.

A publicação usa exclusivamente `/motion-v06/`, a partir da branch de revisão. Não promove esta revisão a landing principal. A aceitação estética continua sendo do operador.
