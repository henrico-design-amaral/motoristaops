# MotoristaOPS Premium V05

Nova experiência construída a partir da análise completa do anexo V04, em 2026-11-29. Entrega local revisável; aceite visual humano e publicação desta versão ainda não realizados.

## Abrir e editar

- `MotoristaOPS-Premium-V05.html`: distribuição em um único HTML, com imagens, fonte, estilos e JavaScript embutidos. Pode ser compartilhada como arquivo e não depende de CDN ou instalação.
- `index.html`: documento semântico com assets locais.
- `styles.css`: tokens de marca, fundamentos, componentes, seções, responsividade e movimento, separados por comentários.
- `app.js`: interações, tradução, navegação por teclado, revisão de mensagem e motion progressivo.
- `source-data.json`: textos/traduções e conteúdo extraídos do anexo sem executar o código original.
- `assets/`: fontes e imagens do anexo, com rastreabilidade em `ASSETS.json`. `hero.webp` é a conversão convencional da hero fornecida; nenhum conteúdo da imagem foi gerado.
- `ANALISE-E-ESPECIFICACAO.md`: diagnóstico antes da implementação, direção, Reference Pack e critérios de aceite.
- `QA.md` e `qa/`: evidências, correções e limites da validação.

## Comandos

Requer Node.js para regenerar ou servir o projeto; a página final não exige runtime Node.

```sh
npm run build
npm run check
npm run dev
```

Prévia: `http://127.0.0.1:4185/`.

O build usa somente módulos nativos do Node. Prettier foi usado para formatar as fontes e o HTML de entrega; não é dependência de runtime. Após regenerar, a formatação adicional do HTML é opcional.

## Intenção de motion

Entrada única da hero, transição de estado de 200 ms nos painéis, feedback de pressão de 160 ms e revelações editoriais selecionadas. Transform e opacidade são os padrões. Rolagem é nativa. Os efeitos respeitam `prefers-reduced-motion`, inclusive alterações em runtime; navegação por teclado aplica trocas imediatas.

As skills `emil-design-eng`, `animate` e `animation-performance` de [emilkowalski/skills](https://github.com/emilkowalski/skills) influenciaram essas decisões: propósito antes do efeito, curvas consistentes, resposta curta, interrupção e propriedades de baixo custo. Não há promessa de premiação ou de superioridade perceptual absoluta.

## Conteúdo e identidade

Instrument Sans, paleta canônica, logo e retrato fornecidos. Oito serviços, cinco categorias, FAQ e traduções PT/EN/ES preservados. Uma avaliação sem comentário não aparece como card vazio; os sete depoimentos com texto foram mantidos com atribuição original. Fotos de categorias continuam identificadas como referência, sujeitas à confirmação de disponibilidade, modelo, lugares e bagagem.

O formulário prepara uma mensagem localmente e oferece um link explícito para continuar no WhatsApp. Não envia a mensagem nem confirma reserva automaticamente.

## Escopo da entrega

Esta implementação vive em `premium-v05/`, separada dos diretórios de publicação atuais. Nenhum workflow de deploy foi alterado. `noindex,nofollow` identifica a versão como prévia. A comparação A/B visual completa com a V04 não foi concluída porque o navegador bloqueou a abertura direta do arquivo original; a V04 foi analisada pelo código e assets, e a V05 foi inspecionada renderizada.
