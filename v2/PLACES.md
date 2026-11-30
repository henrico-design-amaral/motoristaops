# Endereços Google Maps na V2

Pedido recuperado do chat “Analisar versão MotoristaOPS”, com autorização anterior para integrar origem e destino. A implementação compartilhada já existente foi adaptada aos quatro campos da V2 (hero e formulário), mantendo valores, validação, idiomas e revisão pelo WhatsApp. Não envia mensagens automaticamente.

O projeto Google Cloud `motoristaops-web-737079`, nome MotoristaOPS, foi criado em 30/11/2026 por escolha explícita do operador. As quatro contas de faturamento acessíveis estavam encerradas. Não foi reativado faturamento, criada chave ou efetuada consulta real ao Places. A autorização financeira ainda está pendente.

## Configuração

O deploy gera `/v2/assets/places-config.json` a partir de `MOPS_PLACES_ENABLED` (variável) e `MOPS_PLACES_BROWSER_KEY` (secret). O valor padrão é desativado. O arquivo publicado contém uma chave de navegador somente após ativação, que deve estar restrita ao domínio e às APIs necessárias. Nunca gravar uma chave real no Git.

Quando habilitado, carrega o Maps apenas após digitação, com mínimo de três caracteres, debounce, sessão por campo, retorno apenas do endereço formatado e sugestões acessíveis. A digitação manual continua disponível quando o serviço estiver desativado ou indisponível. Os avisos explicam o envio da pesquisa ao Google. A política de privacidade do site já descreve o provedor.

## Validação

Passaram os três testes existentes relevantes: configuração desativada/ausente, texto da seleção e sessão Places simulada com eventos nativos. Os scripts da V2 passaram na verificação de sintaxe. Estes testes não comprovam funcionamento com a API real.

Ativação depende de conta de faturamento ativa, APIs, chave restrita, definição de política de consumo e teste real no domínio. Alertas financeiros não são bloqueios de gasto. Não declarar ativo antes de observar sugestões e seleção reais.
