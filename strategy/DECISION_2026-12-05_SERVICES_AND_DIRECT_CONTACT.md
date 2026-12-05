# MotoristaOPS — serviços e contato direto na V2
Data: 2026-12-05
Projeto: MotoristaOPS
Autoridade: solicitação explícita do operador
Estado: OPERATOR_REQUESTED / PR em rascunho
Escopo: somente a superfície desktop V2. A home mobile oficial permanece byte a byte fora desta alteração.

## Referências analisadas
- Primus Transfer Executive: hierarquia comercial, organização de serviços e navegação.
- Mobility Transfer Executivo: seção de serviços com numeração, títulos, descrições curtas e CTAs diretos.
- RWC Transfer Executive: comunicação objetiva, detalhamento de transfer de aeroporto e contato direto.
- Referências externas orientam estrutura, não identidade. Não copiar paleta, fontes, logo ou componentes proprietários.
- A prancha recebida de serviços mostra seis categorias: Aeroportos, Rodoviárias, Litoral, Interior, Eventos e Reuniões. A prancha anexada é usada como referência visual pontual para a faixa horizontal de seis itens; não substitui a autoridade do Brand Book V2. A identidade visual continua subordinada ao Brand Book V2.

## Alterações solicitadas
1. Remover os formulários da Hero e da seção de orçamento da V2.
2. Remover o carregamento Google Places associado aos formulários.
3. Centralizar horizontalmente os textos da Hero e substituir o formulário por CTA direto ao WhatsApp.
4. Converter a seção de orçamento em bloco de contato direto via WhatsApp e telefone.
5. Organizar os seis serviços em uma faixa horizontal, com ícones Lucide outline de 24 px, rótulos e divisores finos.
6. Preservar a navegação, os links para páginas de serviço existentes, o rodapé e o botão flutuante, ajustando a ocultação do botão para evitar concorrência visual com a Hero, contato e footer.
7. Preservar os masters oficiais de logomarca e favicon; nenhum logo, brasão, retrato ou veículo será redesenhado ou gerado.

## Tipografia — pendência explícita
- O Brand Book V2 e os arquivos atuais definem Instrument Sans e a exceção Instrument Serif já aplicada à Hero.
- O pedido menciona DiscoverSands; a família pública mais próxima encontrada é Discover Sans, descrita em materiais externos da Discover/PULSE como tipografia customizada da marca; não há arquivo correspondente no repositório ou Drive aprovado.
- Não incorporar uma fonte sem arquivo original e confirmação de licença. Até lá, manter a tipografia V2 aprovada; não simular Discover Sans com outra família.
- A mudança tipográfica só será aplicada após recebimento do arquivo licenciado e confirmação de que DiscoverSands significa Discover Sans.

## Invariantes
- Home mobile oficial, mobile router, landing principal, dashboard e assets compartilhados permanecem fora do escopo.
- Logo e favicon oficiais preservados.
- Nenhum formulário permanece na V2 após a implementação.
- Nenhuma integração Google Places é carregada pela V2.
- Nenhuma publicação é declarada sem CI, QA, inspeção visual e aceite.

## Gates
- SEO gate e CI do PR.
- QA Playwright em 1440, 1280, 1024 e 768 px.
- Verificar centralização da Hero, faixa horizontal de serviços, CTAs, contato, footer, favicon e botão flutuante.
- Confirmar ausência de formulários e Google Places.
- Comparar home mobile antes/depois byte a byte.
- Receber e validar arquivo/licença da fonte Discover Sans, se essa for a família pretendida.
- Deploy exclusivo V2 somente após aceite do operador.

## Composição dos serviços — correção da leitura do anexo
A prancha de serviços anexada apresenta seis itens em uma faixa horizontal, nesta ordem: Aeroportos, Rodoviárias, Litoral, Interior, Eventos e Reuniões. A implementação usa essa estrutura, com seis ícones Lucide outline de 24 px e rótulos, sem descrições adicionais ou faixa horizontal de seis itens.

