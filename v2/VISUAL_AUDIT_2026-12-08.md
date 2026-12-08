# MotoristaOPS V2 — auditoria visual e refinamento

Data: 2026-12-08
Base: PR #195, branch feat/fleet-section-desktop-mobile-2026-12-08
Superfície: V2 desktop; seção Frota desktop + seção Frota da home mobile oficial
Status: refinamento de tokens aplicado no branch; publicação PENDENTE

## Evidências inspecionadas

- GitHub Actions preview QA: workflow run 48178472859, commit de preview 60224150939ed8b34dddbc36927e92a9e813e5fe, resultado success.
- Artifact: motoristaops-fleet-preview-qa (SHA-256 4194a2d7951263b6d5637d3df244c02b113ed49a3b457e2cb3f9ee07976a902b).
- Capturas revisadas: desktop 1440, 1280, 1024 e 768 px; mobile oficial 320, 390 e 430 px; rotas de serviço e alias /v2.
- Resultados automatizados: HTTP 200 nas rotas válidas; um H1; sem overflow horizontal; Instrument Serif local carregada; zero erros de console e de página. As rotas custom 404 retornaram 404 com noindex,follow.

## Achados e ações

| Prioridade | Evidência | Ação / estado |
| --- | --- | --- |
| P1 — identidade cromática | v2/reference.css usava creme e dourados fora dos tokens aprovados em fundo de cards, CTA, foco, navegação e destaque editorial. | Corrigido no branch: superfícies claras usam Marfim; CTA e acentos usam Champagne; bordas de apoio usam Champagne Sombra; foco combina Champagne e Grafite. |
| P1 — release da Frota | Os seis primeiros cards continuam sem fotografias finais com origem, autorização comercial, dimensões e hash verificados. | Mantido bloqueio. Placeholders são intencionais; não usar imagens genéricas nem gerar carros por IA. |
| P2 — movimento e interação | O trilho de frota já usa rolagem nativa, snap por proximidade, navegação interrompível, contador, controles e prefers-reduced-motion. | Preservado; nenhuma dependência de animação adicionada. |
| P2 — responsividade | As capturas mostram reflow desktop e mobile; a automação não encontrou overflow horizontal nos viewports verificados. | Mantido. Mobile oficial permanece intacto fora da seção Frota. |
| P2 — política tipográfica | DESIGN.md/design/tokens.json limitam Instrument Serif à H1 da hero, enquanto v2/README.md descreve seu uso em títulos editoriais e a V2 contém usos adicionais. | Divergência documental registrada; nenhuma alteração tipográfica foi feita nesta rodada para evitar mudar a identidade sem resolver a autoridade do token. |
| P3 — referência de componentes | 21st.dev é uma biblioteca React/Tailwind, enquanto V2 é HTML/CSS/JS estático. | Consulta conceitual somente; nenhuma biblioteca ou framework foi adicionado. |

## Refinamento aplicado

- Remoção do gradiente dourado do CTA em favor do token Champagne exato.
- Substituição de superfícies creme não aprovadas por Marfim.
- Cores de foco, hover, texto e bordas alinhadas aos tokens.
- Cabeçalho simplificado para Noite, sem gradiente de tons não canônicos.
- Nenhuma alteração de copy, logo, foto, estrutura de seções ou mobile fora da Frota.


- Refinamento de QA visual: após comparar a primeira captura, a borda dos cards de serviço foi elevada de Champagne Sombra translúcida para o token sólido, com sombra neutra discreta, para preservar separação entre card e superfície Marfim sem criar uma nova cor de marca.

## Pendências para release

1. Obter e validar as seis fotografias reais e autorizadas no manifesto source/landing/FLEET_PHOTO_MANIFEST.json.
2. Executar novamente CI/Playwright após este refinamento e inspecionar as novas capturas.
3. Resolver a divergência documental de escopo do Instrument Serif antes de qualquer mudança tipográfica adicional.
4. Somente então concluir revisão humana dos cards e avaliar merge/deploy.

**Limite:** a inspeção atual cobre o preview gerado pelo CI e não prova que esta revisão está em produção. O branch não deve ser tratado como publicado.