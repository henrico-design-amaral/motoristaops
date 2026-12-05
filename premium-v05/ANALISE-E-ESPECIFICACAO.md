# MotoristaOPS — V04 → experiência V05

Data: 2026-11-29. Status: especificação de implementação, aprovação visual humana pendente.

## Fonte analisada antes de implementar

`C:/Users/henri/Downloads/MotoristaOPS-Hero-Scroll-V04.html`.
SHA-256: `49fe1e3058b6e53f7bb7e1f5469b9d8d3769ebb840b6360878bee1a0f85f6c8c`.
7.613.329 bytes; 10 blocos de CSS cumulativos; 17 imagens no DOM; 7 seções; dois scripts. Abertura direta em file:// bloqueada pelo navegador: inspeção da referência feita pelo código completo e assets; comparação perceptual A/B no navegador permanece limitada por isso.

## Análise de todas as áreas

| Antes (V04) | Depois (V05) | Por quê |
| --- | --- | --- |
| Hero usa altura fixa/clamp e formulário sobreposto | Composição de altura de viewport com imagem editorial e reserva compacta no fluxo | Proporção controlada e menos colisões em telas baixas |
| Dez blocos CSS sobrescrevem tipografia, grids e breakpoints | Um arquivo CSS organizado por tokens, fundamentos, componentes, seções e adaptações | Reduzir ambiguidade e custo de manutenção |
| Instrument Sans na hero; Cormorant no restante | Instrument Sans em todas as áreas editáveis | Recuperar consistência com o contrato de marca |
| Oito cards de serviço com a mesma hierarquia | Uma vitrine grande com seletor numerado e todos os oito serviços | Reduzir repetição e tornar contexto/fotografia protagonistas |
| Cinco veículos pequenos lado a lado | Seletor de categorias com painel amplo, capacidades e CTA contextual | Facilitar comparação sem microtexto |
| Sobre apresenta retrato pequeno e conteúdo centralizado | Retrato real integrado a uma composição editorial assimétrica | Dar presença e atribuição ao atendimento |
| Reviews usam hidden + visibility para manter linhas e incluem avaliação sem texto | Depoimentos completos em rolagem horizontal nativa, com controles acessíveis | Evitar card vazio e paginar com continuidade espacial |
| FAQ densa em duas colunas | Lista de detalhes nativos com boa largura de leitura | Navegação por teclado e manutenção simples |
| Dois formulários com sincronização parcial | Formulário rápido envia os campos ao completo; revisão explícita da mensagem | Preservar dados e clarear a conversão |
| Parallax modifica variáveis herdadas no container e roda também com movimento reduzido | Transform aplicado diretamente à imagem, limitado à hero visível e desativado com reduced-motion | Menor recalculação e acessibilidade correta |
| Hover geral e pouca resposta de pressão | Hover condicionado ao ponteiro fino; feedback de pressão de 160 ms | Melhor resposta em toque e mouse |
| Todas as imagens embutidas, sem carregamento tardio | Assets separados, dimensões explícitas e lazy fora da hero; export portátil adicional | Permitir cache, reduzir documento inicial e preservar portabilidade |
| Menu/idiomas e textos traduzidos existem | PT/EN/ES preservados, menu nativo e foco previsível | Não perder funcionalidade na evolução visual |

## Direção e estrutura

Nome de trabalho: **A tranquilidade começa no trajeto.** Identidade MotoristaOPS em presença L2, tokens oficiais e Instrument Sans. Reaproveitar logo, imagens, retrato, capacidades, contato e traduções do anexo. Não gerar pessoa, logo ou veículo. Categorias continuam explicitamente referenciais e sujeitas à confirmação.

Sequência: header → hero com reserva rápida → serviços → categorias → como funciona → atendimento pessoal → avaliações → FAQ → orçamento → footer. Cada seção apresenta uma unidade editorial. A altura cresce quando conteúdo, zoom ou viewport exigem; não cortar formulários para forçar encaixe.

## Motion e engenharia

- Hero: entrada de linhas uma vez, 700 ms; imagem com deslocamento máximo de 36 px por scroll. Objetivo: hierarquia e continuidade da fotografia.
- Seletor de serviço/veículo: transição de opacidade/transform, 200 ms, interrompível; troca imediata por teclado. Objetivo: mostrar mudança de estado.
- Elementos editoriais selecionados: revelação uma vez, 600 ms; nada de esconder texto funcional ou esperar para clicar.
- Botões: pressão 160 ms, scale(.97). Objetivo: feedback.
- Menu usa disclosure nativo; FAQ usa details/summary; formulário usa validação HTML e uma mensagem revisável sem envio automático.
- Redução de movimento aplicada no CSS e no JS, inclusive quando a preferência muda em runtime.
- Sem biblioteca de animação para efeitos que CSS e Web Animations API resolvem. Sem scroll hijacking, loops decorativos, cursor falso ou vídeo de fundo.

## Reference Pack

- Autoridade: pedido atual + `DESIGN.md`, `VISUAL_LOCK.json` READY e `design/tokens.json` do projeto.
- Referência funcional e assets: V04 anexada, hash acima.
- Design engineering: https://github.com/emilkowalski/skills — consultado em 2026-11-29; skills `emil-design-eng`, `animate`, `animation-performance`. Curva `cubic-bezier(.23,1,.32,1)`; ferramentas proporcionais, propriedades baratas e resposta imediata.
- Repertório interno: `foundation/REQUEST_RESOLVER.md`, `foundation/FAILURE_MEMORY.md`, especialmente regressões tipográficas e de grade.
- Grafo: ferramenta de codebase-memory acessível, mas sem projetos indexados; não houve recuperação por grafo. Relações documentadas aqui: fonte → asset → componente → interação → QA.
- Shell: Node e PowerShell locais; helper `henrico_start.py` ausente no checkout. Contrato Sheldon seguido diretamente. Nenhuma equipe fictícia ou autenticação presumida.

## Critérios de aceite técnico

HTML semântico com texto real, um h1, seções rotuladas e navegação por teclado. Todas as imagens carregadas; layout sem overflow em 390/768/1440 px; idiomas completos; todos os serviços/categorias selecionáveis; transferência de campos entre formulários; mensagem segura e revisável; menu e FAQ funcionais; zero erros de console; conteúdo acessível sem animação; código comentado por responsabilidade; distribuição portátil e arquivos editáveis.

Qualidade visual exige inspeção da V05 renderizada; superioridade estética absoluta ou reconhecimento em galerias não são métricas que código ou testes possam garantir. Não transformar a exigência de melhoria em uma alegação sem evidência.
