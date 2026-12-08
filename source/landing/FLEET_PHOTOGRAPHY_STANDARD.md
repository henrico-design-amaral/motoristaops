# MotoristaOPS — padrão fotográfico da seção Frota

Status: **APPROVED — ordem e referências de categoria/modelo; seis novas fotografias PENDENTES de origem e autorização comercial.**
Escopo: Frota da V2 desktop e da home mobile oficial. Nenhuma outra seção integra esta alteração.

## Objetivo comercial

A MotoristaOPS oferta **categorias de transporte**, não garante o fornecimento de um modelo específico. Os modelos citados nos cards são referências visuais da categoria. Veículo efetivamente alocado, versão, cor, lotação, bagagem, blindagem, parceiro e disponibilidade são confirmados antes da reserva.

## Ordem fixa das categorias

1. Sedã executivo
2. Sedã premium
3. Sedã blindado
4. SUV executivo
5. SUV premium
6. SUV blindada
7. Minivan executiva
8. Van executiva
9. Ônibus executivo
10. Helicóptero

## Referências de modelo aprovadas para a apresentação

| # | Categoria | Referência visual | Ano/modelo | Cor | Estado |
|---:|---|---|---|---|---|
| 01 | Sedã executivo | Toyota Corolla Hybrid Altis Hybrid Premium | 2025/2025 | Preto | Modelo/versão de referência definidos; foto autorizada pendente |
| 02 | Sedã premium | Mercedes-Benz C180 W206 | 2025 | Preto | Referência definida; unidade/parceiro no Brasil ainda precisa ser confirmada |
| 03 | Sedã blindado | Chery Arrizo 6 Pro Max Drive | 2025 | Preto | **Confirmado pelo operador em 2026-12-08; substitui a referência GSX** |
| 04 | SUV executivo | Chery Tiggo 8 | 2025 | Não especificada | Nome literal preservado; não acrescentar sufixo “Pro” sem aprovação |
| 05 | SUV premium | Jeep Commander | 2025 | Preto | Referência definida; acabamento da unidade ainda não especificado |
| 06 | SUV blindada | Volvo XC90 | 2025 | Preto | Referência definida; blindagem depende de unidade parceira e documentação |
| 07 | Minivan executiva | Manter a fotografia atual | — | — | Preservar |
| 08 | Van executiva | Manter a fotografia atual | — | — | Preservar |
| 09 | Ônibus executivo | Manter a fotografia atual | — | — | Preservar |
| 10 | Helicóptero | Manter a fotografia atual | — | — | Preservar |

A faixa de pesquisa solicitada é 2023–2026. Priorizar ano/modelo 2025 quando a versão estiver disponível. Não confundir ano de fabricação com ano/modelo brasileiro.

A referência **Chery Arrizo 6 GSX** está superada e não deve reaparecer: o operador confirmou **Chery Arrizo 6 Pro Max Drive 2025 — Preto**. A nomenclatura exibida no card segue a redação literal aprovada.

Para o **Chery Tiggo 8**, o card mantém o nome informado pelo operador. Fontes públicas podem descrever a atualização brasileira como Tiggo 8 Pro, mas isso não autoriza acrescentar o sufixo ao material sem confirmação.

## Regras de fotografia

- Fidelidade extrema ao modelo, geração, ano/modelo, acabamento e cor.
- Fotografias reais, nítidas e em alta resolução, com carroceria inteira e detalhes frontais identificáveis.
- Os seis primeiros cards devem pertencer à mesma família de ensaio: ambiente neutro e aberto, perspectiva dianteira em três quartos, altura de câmera, escala, horizonte, luz e recorte coerentes.
- Não distorcer carroceria, grade, faróis, lanternas, rodas, emblemas, vidros, proporções, versão ou cor.
- Não inventar acabamento, emblema, blindagem, acessórios ou detalhes de geração.
- Não usar sedã/SUV genérico como substituto.
- Não gerar os veículos por IA. Não usar imagem gerada para sugerir que uma unidade real está disponível.
- Não transformar fotografias de parceiros em prova de frota própria.
- As fotografias de minivan, van, ônibus e helicóptero permanecem inalteradas.
- Desktop e mobile devem usar os mesmos seis arquivos finais, com SHA-256 idêntico; o reflow pode alterar somente a apresentação, não a imagem.

## Origem, autorização e rastreabilidade

Para cada um dos seis arquivos finais, registrar no manifesto `FLEET_PHOTO_MANIFEST.json`:
- fabricante, modelo, geração, ano/modelo e acabamento identificável;
- cor e ângulo;
- URL ou referência do arquivo original e titular;
- autorização/licença expressa para uso comercial na landing;
- referência documental da autorização;
- largura/altura verificadas;
- SHA-256 do arquivo final.

Material de imprensa de fabricante é referência de identificação, não autorização automática para publicidade. A Volvo declara que uso comercial de suas imagens exige permissão prévia por escrito. Imagem enviada por parceiro ou operador também precisa ter titular e autorização de uso registrados.

## Blindados

O título da categoria não prova que a unidade fotografada é blindada. O selo “BLINDADO” identifica a categoria de solicitação, não certifica a fotografia nem uma unidade específica. A imagem pode representar apenas o modelo-base; não simular vidro balístico, espessura, reforços ou conversão não documentada. Blindagem e documentação da unidade alocada devem ser verificadas antes da reserva.

## Interação e aplicação da skill Apple Design

A skill orienta comportamento e qualidade de interação; não substitui Brand Book V2, `DESIGN.md`, `VISUAL_LOCK.json`, tokens ou assets oficiais.

- Rolagem horizontal nativa e manipulação direta por toque/trackpad.
- Snap em proximidade, preservando a inércia nativa em vez de forçar paradas a cada card.
- Navegação por botões com resposta imediata, contador de posição e estado desabilitado nos limites.
- Movimento suave pode ser interrompido por nova interação; o alvo de navegação é atualizado antes da rolagem.
- Atualização de posição limitada a `requestAnimationFrame`; sincronização em `scrollend` com fallback.
- Alvos de toque com pelo menos 44 px; CTA com pelo menos 48 px.
- Teclado, foco visível, região nomeada e contador anunciado por tecnologia assistiva.
- Respeito a `prefers-reduced-motion`; sem animação decorativa, som ou vibração.
- Tipografia Instrument Sans em toda a seção; cores exclusivamente dos tokens MotoristaOPS.

## QA antes da publicação

1. Conferir cada fotografia em resolução integral, não apenas a miniatura do card.
2. Comparar frente, perfil, traseira, conjunto óptico, grade, rodas e proporções com fonte confiável do mesmo ano/modelo.
3. Confirmar cor e acabamento sem misturar gerações.
4. Conferir autorização de uso e procedência.
5. Confirmar que minivan, van, ônibus e helicóptero continuam com os arquivos originais.
6. Verificar que os mesmos seis arquivos, com SHA-256 idêntico, são usados no desktop e mobile.
7. Inspecionar cada card em desktop e mobile, incluindo textos longos, recorte, foco, CTA, rolagem, botões e movimento reduzido.
8. Não publicar enquanto houver dúvida de identidade, ano/modelo, direito de uso ou blindagem.

## Gate de publicação

Os seis primeiros cards estão com placeholders no branch de revisão porque as fotografias autorizadas ainda não foram fornecidas/validadas. Isso é intencional: não substituir por fotos aproximadas.

O deploy desktop e mobile falha enquanto:
- houver `data-image-status="pending"`;
- o manifesto não estiver `APPROVED`;
- faltar arquivo, origem, titular, autorização comercial, dimensão ou SHA-256;
- os hashes entre desktop e mobile divergirem.

O preview não é publicação. A liberação depende de seis arquivos finais aprovados e do gate `scripts/fleet-release-gate.mjs`.

## Fontes de pesquisa consultadas

- Skill Apple Design fornecida no projeto e repositório upstream: https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md
- Toyota Brasil, preços públicos maio/2025 (Corolla Hybrid Altis Hybrid Premium, ano/modelo 2025/2025): https://media.toyota.com.br/89de6530-6ece-41eb-a653-956e8da28c36.pdf
- Toyota Brasil, catálogo técnico Corolla Altis Hybrid Premium: https://media.toyota.com.br/18601352-66bd-4d30-865c-c0b0344be76f.pdf
- Mercedes-Benz, Rescue Card C180 W206 (2021–2026): https://rk.mb-qr.com/pt-br/card/206.041/
- CAOA Chery Arrizo 6 2025 Pro Max Drive: https://www.autoo.com.br/caoa-chery-arrizo-6-2025-esta-de-volta-ao-brasil-e-mais-equipado/
- CAOA, atualização Tiggo 8 em 2024 para MY2025: https://www.caoa.com.br/noticia/novo-tiggo-8-pro-evolucao-em-todos-os-aspectos
- Jeep Commander MY2025, Stellantis Media: https://www.media.stellantis.com/br-pt/jeep/jeep-commander-my-2025
- Volvo XC90 atualizado, comunicado de 28/11/2024: https://www.volvocars.com/br/media/press-releases/05C825131D7FC6E3/
- Volvo XC90 Black Edition exterior, imagem de imprensa publicada em 09/02/2025: https://www.volvocars.com/br/media/images/88ef3268dff54e7dbc00b38400847c5a/
- Volvo copyright notice (uso comercial requer permissão prévia por escrito): https://www.volvocars.com/br/legal/terms/terms-copyright-notice/

Pesquisa externa serve para identificar modelo/ano e orientar QA; não comprova disponibilidade comercial, blindagem de uma unidade parceira ou licença de publicação das fotografias.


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
