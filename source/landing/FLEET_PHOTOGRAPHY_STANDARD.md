# MotoristaOPS — padrão fotográfico da seção Frota

## Decisão posterior do operador — 09/12/2026 (prevalece no escopo da Frota)
O operador autorizou expressamente **dez imagens sintéticas próprias geradas por IA** (os seis modelos de automóveis e quatro referências de transporte) no mesmo cenário executivo. Esta exceção substitui a regra histórica de preservar os arquivos dos cards 07–10 e dispensa licença fotográfica de terceiros, pois a entrega usa material originalmente gerado para o projeto. **Não implica validação documental de fidelidade absoluta** dos acabamentos nem existência ou blindagem de qualquer unidade da operação.

A comunicação deve usar “imagens ilustrativas geradas digitalmente”, nunca “fotografias reais da frota” ou “veículos próprios/confirmados”. O modelo efetivo, passageiros, bagagem, blindagem e disponibilidade continuam sujeitos a confirmação anterior à reserva.

Fonte verificável da arte publicada: `source/landing/FLEET_GENERATED_ASSETS_MANIFEST.json` com os dez caminhos WebP, SHA-256, resoluções e autoria gerada sob solicitação do operador. As imagens não incorporam o logotipo oficial MotoristaOPS; a identidade permanece no HTML/CSS aprovado.


Status: **APPROVED — requisitos de qualidade e ordem; seleção de uma referência de modelo ainda PENDENTE.**  
Escopo: seção Frota da landing V2 desktop. Não altera a página mobile oficial.

## Objetivo comercial

A MotoristaOPS oferta **categorias de transporte**, não promete um modelo específico. Os modelos citados nos cards são referências ilustrativas da categoria. O modelo efetivamente alocado, a versão, a cor, a lotação, a bagagem, a blindagem, o parceiro e a disponibilidade são confirmados antes da reserva.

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

## Referências de modelo solicitadas

| # | Categoria | Referência solicitada | Ano/modelo de pesquisa | Cor | Estado |
|---:|---|---|---|---|---|
| 01 | Sedã executivo | Toyota Corolla Hybrid | MY 2025/2025; versão Altis Hybrid Premium | Preto | Candidato consistente com o intervalo |
| 02 | Sedã premium | Mercedes-Benz C180 W206 | MY 2025 (candidato); geração W206 | Preto | Referência global W206 (2021–2026); unidade/parceiro no Brasil precisa ser confirmada |
| 03 | Sedã blindado | Chery Arrizo 6 GSX | GSX corresponde a ano/modelo 2021/2022; Arrizo 6 2025 é Pro Max Drive | Preto | **PENDENTE — conflito de versão/ano** |
| 04 | SUV executivo | Chery Tiggo 8 | MY 2025; atualização brasileira identificada como Tiggo 8 Pro (grade Big Diamond, conjunto óptico novo, rodas 19 polegadas) | Preto metálico disponível; cor não especificada pelo operador | Confirmar nomenclatura da referência e cor |
| 05 | SUV premium | Jeep Commander | MY 2025 | Preto | Referência MY2025 disponível; acabamento da unidade ainda não especificado |
| 06 | SUV blindada | Volvo XC90 | MY 2025 atualizado | Preto | Referência MY2025/Black Edition disponível; blindagem depende de unidade parceira comprovada |
| 07 | Minivan executiva | Manter a imagem atual | — | — | Preservar sem alteração |
| 08 | Van executiva | Manter a imagem atual | — | — | Preservar sem alteração |
| 09 | Ônibus executivo | Manter a imagem atual | — | — | Preservar sem alteração |
| 10 | Helicóptero | Manter a imagem atual | — | — | Preservar sem alteração |

A faixa pedida pelo operador é 2023–2026. Priorizar MY2025 (ano anterior ao pedido) quando a versão estiver disponível nessa faixa. Não confundir ano de fabricação com ano/modelo brasileiro.

## Regras de fotografia

- Fidelidade extrema ao modelo e à geração indicados; não usar sedã/SUV genérico como substituto.
- Fotografias nítidas, em alta resolução, com carroceria inteira e detalhes frontais legíveis.
- Os seis primeiros cards devem pertencer a uma mesma família de ensaio: ambiente neutro, aberto, sem cenário comercial aleatório; perspectiva dianteira em três quartos, altura de câmera, escala, horizonte, luz e recorte coerentes.
- Não distorcer carroceria, grade, faróis, lanternas, rodas, emblemas, vidros, proporções, versão ou cor para “parecer mais premium”.
- Não inventar acabamento, emblema, blindagem, acessórios ou detalhes de geração.
- As imagens atuais dos cards 07–10 permanecem inalteradas até nova instrução do operador.
- Se for necessário unificar o fundo, preservar integralmente os pixels e a geometria do veículo de origem; a composição do fundo deve ser determinística e não pode redesenhar o automóvel.
- Imagem gerada ou de banco de imagens não pode ser identificada como foto documental de veículo parceiro ou frota própria.

## Origem, autorização e rastreabilidade

Para cada arquivo final, registrar:
- fabricante, modelo, geração, ano/modelo e acabamento identificável;
- cor e ângulo;
- URL/arquivo original e titular da imagem;
- autorização/licença para uso comercial na landing;
- resolução original, recorte e SHA-256 do arquivo publicado.

Material de imprensa de fabricante é referência de identificação, não autorização automática para publicidade. A Volvo declara que uso comercial de suas imagens exige permissão prévia por escrito. Se a licença comercial não estiver comprovada, não publicar o arquivo; solicitar mídia autorizada ao parceiro ou usar outra fonte licenciada.

## Blindados

O título da categoria não prova que a unidade fotografada é blindada. Exibir selo “BLINDADO” e afirmar nível/proteção somente quando a unidade parceira e a documentação da blindagem forem confirmadas. A foto do modelo-base pode servir como referência de carroceria, mas não pode simular vidro balístico, espessura, reforços ou qualquer conversão não documentada.

## QA antes da publicação

1. Conferir a foto original em resolução integral, não apenas a miniatura do card.
2. Comparar frente, perfil, traseira, conjunto óptico, grade, rodas e proporções com fonte confiável do mesmo ano/modelo.
3. Confirmar cor e acabamento sem misturar gerações.
4. Conferir autorização de uso e procedência.
5. Verificar consistência do ensaio entre os seis primeiros cards e preservar as quatro fotos restantes.
6. Inspecionar cada card em desktop e mobile, incluindo textos longos, recorte, foco, CTA e rolagem horizontal.
7. Não publicar enquanto houver dúvida de identidade, ano/modelo, direito de uso ou blindagem.

## Fontes de pesquisa consultadas

- Apple Design, skill oficial: https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md
- Coleção de skills Emil Kowalski: https://github.com/emilkowalski/skills
- Toyota Brasil, preços públicos maio/2025 (Corolla Hybrid Altis Hybrid Premium, ano/modelo 2025/2025): https://media.toyota.com.br/89de6530-6ece-41eb-a653-956e8da28c36.pdf
- Toyota Brasil, catálogo técnico Corolla Altis Hybrid Premium: https://media.toyota.com.br/18601352-66bd-4d30-865c-c0b0344be76f.pdf
- Mercedes-Benz, Rescue Card C180 W206 (2021–2026): https://rk.mb-qr.com/pt-br/card/206.041/
- CAOA Chery Arrizo 6 2025 Pro Max Drive: https://www.autoo.com.br/caoa-chery-arrizo-6-2025-esta-de-volta-ao-brasil-e-mais-equipado/
- CAOA, atualização Tiggo 8 Pro em 2024 para MY2025: https://www.caoa.com.br/noticia/novo-tiggo-8-pro-evolucao-em-todos-os-aspectos
- Jeep Commander MY2025, Stellantis Media: https://www.media.stellantis.com/br-pt/jeep/jeep-commander-my-2025
- Volvo XC90 atualizado, comunicado de 28/11/2024: https://www.volvocars.com/br/media/press-releases/05C825131D7FC6E3/
- Volvo XC90 Black Edition exterior, imagem de imprensa publicada em 09/02/2025: https://www.volvocars.com/br/media/images/88ef3268dff54e7dbc00b38400847c5a/
- Volvo copyright notice (uso comercial requer permissão prévia por escrito): https://www.volvocars.com/br/legal/terms/terms-copyright-notice/

Pesquisa externa serve para identificar geração/modelo/ano e orientar QA; não comprova que o parceiro possui a unidade, que ela está blindada ou que a imagem está licenciada para uso comercial.
