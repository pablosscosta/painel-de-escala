# Spec 0002: visão da semana

- **Status:** implementada
- **Item do roadmap:** 3. Visão da semana

## Objetivo

A funcionária vê a semana inteira de uma vez, de segunda a domingo, e sabe em quais dias trabalha, em que horário e quantas horas vai fazer na semana. Deu certo quando ela responde "quando trabalho esta semana?" e "quantas horas?" sem abrir o calendário, e consegue olhar as outras semanas do período com as setas.

Esta tela também cumpre a "lista dos próximos dias" da tela Hoje de referência (spec 0001, fora do escopo): até as abas do item 5, ela fica logo abaixo do cartão Hoje.

## Comportamento

Os exemplos usam a escala fictícia da Ana (`escala.exemplo.json`): turno T1 das 10:00 às 22:00 com intervalo das 15:00 às 16:00 (11h trabalhadas), trabalho em dias alternados a partir de 14/12 (segunda), feriados 25/12 (folga) e 01/01 (trabalho). O período tem 4 semanas: 14/12–20/12, 21/12–27/12, 28/12–03/01 e 04/01–10/01. O "agora" é sempre em America/Sao_Paulo e vem do `App`.

Semana inicial:

- **Dado** 14/12 às 09:00 **então** a semana mostrada é a 1 (14/12 a 20/12), com a linha de 14/12 destacada como hoje.
- **Dado** 31/12 às 23:00 **então** a semana 3 (28/12 a 03/01), atravessando o ano, com 31/12 destacado.
- **Dado** 13/12 (antes do período) **então** a semana 1, sem dia destacado.
- **Dado** 11/01 (depois do período) **então** a semana 4, sem dia destacado.

Cabeçalho e total:

- **Dado** a semana 1 **então** o cabeçalho diz "Semana 1 de 4 · 14/12 a 20/12" e o total "44h trabalhadas".
- **Dado** a semana 2 **então** "33h trabalhadas" (22, 24 e 26; 25/12 é feriado em folga).
- **Dado** a semana 3 **então** "44h trabalhadas" (01/01 é feriado trabalhado e conta).

Linhas dos dias (uma por dia, seg a dom, sempre com texto):

- **Dado** 14/12 (trabalho) **então** "Segunda, 14/12 · Trabalho · 10:00–22:00".
- **Dado** 15/12 (folga) **então** "Terça, 15/12 · Folga".
- **Dado** 25/12 (feriado em folga) **então** "Sexta, 25/12 · Folga" com a etiqueta "Feriado: Natal".
- **Dado** 01/01 (feriado em trabalho) **então** "Sexta, 01/01 · Trabalho · 10:00–22:00" com a etiqueta "Feriado: Confraternização".
- **Dado** hoje dentro da semana **então** a linha de hoje tem destaque visual **e** a palavra "Hoje" em texto, e `aria-current="date"`.

Navegação:

- **Dado** a semana 1 **quando** toco em "Próxima semana" **então** aparece a semana 2.
- **Dado** a semana 1 **então** "Semana anterior" fica desabilitada; na semana 4, "Próxima semana" fica desabilitada. Nunca aparece uma semana fora do período.
- **Dado** que naveguei para outra semana **quando** o relógio avança (atualização de 30 s) **então** a semana escolhida continua na tela; só o destaque de hoje acompanha o relógio.
- **Dado** um leitor de tela **quando** troco de semana **então** o novo cabeçalho é anunciado (`aria-live="polite"`).
- As setas são botões com rótulo em texto acessível ("Semana anterior", "Próxima semana"), usáveis por teclado.

Escala que não começa na segunda (escala real futura):

- **Dado** um período que começa numa quarta **então** a primeira semana ainda mostra seg a dom, e os dias fora do período aparecem como "Fora da escala", sem horário, e não somam horas.

Erro:

- **Dado** a escala inválida **então** continua só a mensagem de erro do item 1, sem semana.

## Contrato

Sem API. Peças novas:

- `src/lib/week.ts` (funções puras):
  - `periodWeeks(schedule): IsoDate[]`: as segundas-feiras do período, em ordem.
  - `initialWeekIndex(weeks, today): number`: a semana que contém hoje; antes do período, 0; depois, a última.
  - `weekDays(schedule, weekStart): WeekDay[]`: 7 itens `{ date, kind: 'work' | 'off' | 'outside', shift, holiday }`.
  - O total da semana reaproveita `weeklyTotals` e `formatHours` de `hours.ts`.
- `src/components/WeekView.tsx`: recebe `schedule` e `now` (o mesmo `now` do `TodayCard`), guarda o índice da semana em `useState`.
- `App`: renderiza `WeekView` abaixo do `TodayCard`.
- Estilos com os tokens de `src/index.css`: `--color-turno-tint` no fundo do dia trabalhado, a mesma etiqueta de feriado do cartão Hoje, borda `--color-turno` na linha de hoje.

## Critérios de aceite

- [x] 7 linhas, de segunda a domingo, cada uma com dia da semana, data e rótulo em texto: "Trabalho" com horário, "Folga" ou "Fora da escala"; feriado como etiqueta em texto nos dois casos.
- [x] Hoje destacado com cor **e** a palavra "Hoje", com `aria-current="date"`.
- [x] Abre na semana de hoje; antes do período na primeira, depois na última.
- [x] Setas navegam entre as 4 semanas, desabilitadas nas pontas, com rótulo acessível e uso por teclado.
- [x] Total da semana: 44h, 33h, 44h e 33h no exemplo, batendo com `weeklyTotals`.
- [x] Testes unitários de `week.ts`: semana inicial (antes, dentro, virada do ano, depois), dias de trabalho, folga, feriado em folga, feriado em trabalho e dias fora do período.
- [x] Testes de componente: rótulos, destaque de hoje, navegação e botões desabilitados nas pontas.
- [x] Não muda: cartão Hoje, validação e mensagem de erro; nenhuma dependência nova.
- [x] Sem rolagem horizontal em 360 px.
- [x] lint, `format:check`, `test:coverage` e build passam.

## Fora do escopo

- Abas Hoje/Semana/Mês e layout de computador: item 5.
- Intervalo e horas de cada dia na linha: vão no detalhe do dia, item 4.
- Deslizar o dedo para trocar de semana: as setas bastam e são acessíveis.
- Botão "voltar para esta semana": com 4 semanas, as setas resolvem.

## Decisões

Aprovadas pelo Pablo em 14/12/2026:

1. A visão da semana, abaixo do cartão Hoje, cumpre a lista dos próximos dias da tela de referência; não há lista separada.
2. Texto do total: "44h trabalhadas".
3. A semana escolhida não volta sozinha para a de hoje quando o dia vira; só o destaque de hoje acompanha o relógio.
