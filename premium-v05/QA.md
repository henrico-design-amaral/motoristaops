# QA — MotoristaOPS Premium V05

Data: 2026-11-29. Resultado técnico local: **PASS**. Inspeção visual V05: realizada. Aceite estético humano: **PENDENTE**. Publicação: não realizada nesta entrega.

## Evidência

- Fonte: `C:/Users/henri/Downloads/MotoristaOPS-Hero-Scroll-V04.html`.
- SHA-256 da fonte: `49fe1e3058b6e53f7bb7e1f5469b9d8d3769ebb840b6360878bee1a0f85f6c8c`.
- Implementação: `http://127.0.0.1:4185/`.
- Portátil verificado: `http://127.0.0.1:4185/MotoristaOPS-Premium-V05.html?qa=final`.
- `qa/full-desktop-1440.jpg`: página completa renderizada.
- `qa/hero-desktop-1440x900.jpg` e `qa/hero-mobile-390x844.jpg`.
- Capturas finais por seção: `qa/servicos-desktop-final.jpg`, `qa/veiculos-desktop-final.jpg`, `qa/como-funciona-desktop-final.jpg`, `qa/atendimento-desktop-final.jpg`, `qa/reviews-desktop-final.jpg`, `qa/duvidas-desktop-final.jpg`, `qa/booking-desktop-final.jpg`.

As capturas do navegador são JPEG. O viewport de 1440 px possui uma área útil de aproximadamente 1425 px devido à barra vertical do navegador. A medição de overflow considera essa diferença e não a confunde com conteúdo fora da tela.

## Verificações executadas

| Verificação | Resultado |
| --- | --- |
| Sintaxe JavaScript da aplicação e do build | PASS |
| Script embutido no portátil idêntico ao `app.js`, sem corrupção de caracteres | PASS |
| Portátil sem caminhos de assets externos ou dependências de runtime remotas | PASS |
| Um h1, IDs únicos e âncoras válidas | PASS |
| 15 assets usados pelo HTML/CSS existem | PASS |
| Viewports 320×740, 390×844, 768×1024, 1440×700 e 1440×900 | Sem overflow horizontal na medição |
| PT, EN e ES | Texto visível e opções traduzidos; valores preenchidos preservados |
| Oito serviços | Todos os painéis acionados e verificados visíveis |
| Cinco categorias | Todos os painéis acionados e verificados visíveis |
| Setas do teclado nos tabs | Estado e foco avançam corretamente |
| Menu mobile / Escape | Abre, fecha e retorna foco ao disparador |
| FAQ | Details abre por interação nativa |
| Orçamento rápido → completo | Origem, destino, data e horário preservados |
| Revisão do orçamento | Passageiros, malas, serviço, categoria e observações incluídos corretamente |
| Endereço contendo somente espaços | Rejeitado com mensagem de validação |
| Continuação no WhatsApp | Link preparado e inspecionado; não houve envio |
| Console da aplicação e portátil após correções | Zero erros |
| Fontes | Instrument Sans carregada; família computada confirmada |

## Convergência

1. Overflow mobile: trilhos e grids usavam tamanho mínimo intrínseco e alargavam o documento para 1237 px. Corrigido com tracks `minmax(0,1fr)` e `min-width:0`; pós-correção a área útil de 390 px mede 375 px, sem overflow.
2. Legibilidade da hero: escurecimento uniforme do asset fotográfico ampliado sem gerar ou alterar sujeitos/cenário.
3. Densidade desktop: serviços, veículos, processo, atendimento, avaliações e FAQ medidos em 812 px de conteúdo a 1440×900, além do header de 88 px. Hero mede 900 px. Formulário mede 820 px e pode crescer com revisão/erros, sem cortar controles.
4. Empacotamento: `String.replace` interpretava `$$` ao inserir o script no portátil, produzindo declaração duplicada. Trocado por callbacks de substituição. Gate novo compara o script final byte a byte com a fonte e compila-o. Reteste do portátil: idioma e troca de serviço funcionais, console limpo.
5. Contraste de texto pequeno nas superfícies claras: Champagne Sombra sobre Marfim mede 3,74:1. Metadados textuais essenciais passaram para Grafite sobre Marfim, 15,86:1; Champagne permanece em acentos não textuais e números grandes. Champagne sobre Noite mede 7,99:1. Foco em áreas claras usa Grafite.

## Cinco superfícies de fidelidade e qualidade

- Tipografia: uma família editável; escalas e wrapping inspecionados em desktop/mobile; labels e controles legíveis.
- Espaçamento: grade única, alinhamentos compartilhados, conteúdo sem clipping e formulário no fluxo.
- Cores: tokens oficiais, contraste medido nas combinações planas; fotografia fornecida mantém suas cores naturais.
- Imagens: logo e retrato fornecidos, sem geração. Fotos de categorias permanecem pequenas por sua resolução de origem (282×141 px); hero foi convertida de PNG para WebP de maneira convencional.
- Conteúdo: serviços, capacidades, contato, FAQ e depoimentos rastreáveis ao anexo. Copy editorial nova registrada na especificação; traduções preservadas/adicionadas para os três idiomas.

## Motion: o que foi e não foi provado

Inspecionados no navegador: entrada da hero, mudança de painéis, resposta de foco e pressão, rolagem e apresentação da página completa. Verificados no código: guardas de reduced-motion no CSS e JavaScript, cancelamento ao mudar a preferência, hover condicionado, ausência de loops infinitos e de variáveis herdadas atualizadas por frame.

Não houve perfil de GPU/FPS em telefone físico, medição de Core Web Vitals em produção, auditoria WCAG completa ou emulação de reduced-motion no navegador. Esses resultados não são presumidos a partir de um desktop rápido.

## Comparação com a V04 e limite de conclusão

O HTML portátil V05 tem aproximadamente 4,79 MB, frente a 7,61 MB do anexo: redução de cerca de 37%. O HTML servido separado tem aproximadamente 99 KB formatado, com mídia cacheável e carregamento tardio fora da hero. Dez blocos de CSS foram substituídos por um arquivo organizado; não há biblioteca de animação em runtime.

O navegador bloqueou `file://` para a V04. Portanto, o baseline foi analisado por código e assets; não foi produzido um A/B renderizado completo da V04 e V05. A inspeção da nova página e as melhorias técnicas estão documentadas, mas não justificam alegar superioridade absoluta em todo dispositivo, aspecto estético ou métrica de conversão.

final result: passed
