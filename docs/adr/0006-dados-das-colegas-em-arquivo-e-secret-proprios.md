# 0006. Dados das colegas em arquivo e secret próprios

- **Status:** aceita
- **Data:** 2026-12-15

## Contexto

- A tela Hoje passa a mostrar quem mais trabalha no dia do turno destacado (spec 0005). As escalas das colegas vêm da mesma planilha que a da funcionária.
- São dados de outras pessoas: valem as mesmas regras da ADR 0004 (nada real no git, repositório com dados fictícios, deploy alimentado por secret).
- O site só precisa do primeiro nome e do horário de cada colega por dia; o formato de `escala.json` (intervalo, feriados, todos os dias do período) é mais do que isso.

## Decisão

- As colegas ficam num JSON próprio, `src/data/colegas.json` (ignorado pelo git), com uma tabela de turnos (`start`/`end`) e, por colega, `firstName` e um mapa data → código do turno. Período e horário da loja vêm de `escala.json`.
- O repositório tem `src/data/colegas.exemplo.json`, com colegas fictícias, usado sempre nos testes. O alias `@colegas` segue o modelo de `@escala`.
- No deploy, um secret novo, `COLEGAS_JSON`, separado de `ESCALA_JSON`. O deploy falha se ele estiver vazio, em vez de publicar as colegas fictícias.
- `validateColleagues` valida o arquivo contra a escala (período e horário da loja), no site e no `npm run validate:escala`. Arquivo inválido não derruba a escala: só a linha das colegas mostra uma mensagem curta.
- Só o primeiro nome aparece. A validação aceita nome composto ("Ana Paula"); cabe a quem monta o arquivo não pôr sobrenome.

## Alternativas

- **Colegas dentro de `escala.json` e do mesmo secret:** um secret a menos, mas mudaria o formato da escala da funcionária e obrigaria a regravar tudo para atualizar só as colegas.
- **Mesmo formato de `escala.json` para cada colega:** reaproveitaria `validateSchedule`, mas exigiria intervalo, feriados e todos os dias do período para dados que a tela não usa.
- **Deploy sem colegas quando o secret faltar:** a tela continuaria funcionando, mas um esquecimento passaria despercebido; falhar deixa o problema visível, como já acontece com `ESCALA_JSON`.

## Consequências

- O primeiro nome das colegas vai no JavaScript publicado, com o mesmo alcance da escala (quem tiver o link vê). Termos de aceite ou controle de acesso ficam para quando a demanda crescer.
- Atualizar as colegas: `npm run validate:escala`, `gh secret set COLEGAS_JSON < src/data/colegas.json` e rodar o deploy.
- Rodar `npm run validate:escala` sem argumentos agora exige também `src/data/colegas.json`.
- Mudar o período da escala pode invalidar as colegas (datas fora do período); os dois arquivos são conferidos juntos.
