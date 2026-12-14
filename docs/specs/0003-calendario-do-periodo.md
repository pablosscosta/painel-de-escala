# Spec 0003: calendário do período

- **Status:** implementada
- **Item do roadmap:** 4. Visão do período (calendário)

## Objetivo

A funcionária vê o período inteiro da escala (14/12 a 10/01) numa grade só e, tocando num dia, confere o horário, o intervalo, as horas e o feriado daquele dia. Deu certo quando ela responde "trabalho no dia 31?" e "qual é o meu intervalo no dia 2?" sem trocar de semana, e quando a grade cabe num celular de 360 px sem rolagem horizontal.

É a tela Mês de referência (`docs/marca.md`): horário escrito nos dias de trabalho, ponto âmbar no feriado e detalhe do dia ao tocar. Até as abas do item 5, ela fica abaixo da visão da semana.

## Comportamento

Os exemplos usam a escala fictícia da Ana (`escala.exemplo.json`): turno T1 das 10:00 às 22:00 com intervalo das 15:00 às 16:00 (11h trabalhadas), trabalho em dias alternados a partir de 14/12 (segunda), feriados 25/12 (folga) e 01/01 (trabalho). O período tem 4 semanas completas, de 14/12 (segunda) a 10/01 (domingo). O "agora" é sempre em America/Sao_Paulo e vem do `App`.

Grade:

- **Dado** a escala da Ana **então** o título diz "Dezembro 2026 a janeiro 2027" e a grade tem uma linha de cabeçalho com os dias da semana (Seg a Dom) e 4 linhas de 7 dias, em ordem, de 14/12 a 10/01.
- **Dado** o primeiro dia da grade e o primeiro dia de cada mês **então** o número do dia vem com o mês abreviado: "14 dez" e "1 jan". Os outros dias mostram só o número.
- **Dado** um período que não começa na segunda ou não termina no domingo (escala real futura) **então** os dias fora do período aparecem como células vazias, sem botão e sem texto lido pelo leitor de tela.

Cada dia (sempre com texto, nunca só cor):

- **Dado** 14/12 (trabalho) **então** a célula mostra "14 dez", "10:00" e "22:00" em linhas separadas, com o fundo de dia trabalhado.
- **Dado** 15/12 (folga) **então** a célula mostra "15" e "Folga".
- **Dado** 25/12 (feriado em folga) **então** "25", "Folga" e o ponto âmbar de feriado.
- **Dado** 01/01 (feriado em trabalho) **então** "1 jan", "10:00", "22:00" e o ponto âmbar.
- **Dado** a grade **então** abaixo dela há uma legenda em texto: "● Feriado". O ponto é uma forma que só aparece nos feriados, explicada pela legenda; o nome do feriado vem no detalhe.
- **Dado** um leitor de tela **então** cada dia é lido por inteiro, como na semana: "Quinta, 31/12 · Folga", "Sexta, 01/01 · Trabalho · 10:00–22:00 · Feriado: Confraternização".

Hoje:

- **Dado** 31/12 às 23:00 **então** a célula de 31/12 tem borda de destaque **e** `aria-current="date"`, e o nome lido começa com "Hoje".
- **Dado** 13/12 ou 11/01 (fora do período) **então** nenhum dia tem destaque de hoje.

Detalhe do dia:

- **Dado** que abro o site em 16/12 **então** o detalhe já mostra o dia de hoje (16/12).
- **Dado** que abro o site antes ou depois do período **então** nenhum dia está selecionado e o detalhe diz "Toque num dia para ver o horário."
- **Dado** a grade **quando** toco em 14/12 **então** o detalhe mostra:
  - "Segunda, 14/12 · Trabalho";
  - "Horário: 10:00–22:00";
  - "Intervalo: 15:00–16:00";
  - "11h trabalhadas".
- **Dado** a grade **quando** toco em 15/12 **então** o detalhe mostra "Terça, 15/12 · Folga", sem horário, intervalo nem horas.
- **Dado** a grade **quando** toco em 25/12 **então** "Sexta, 25/12 · Folga" e a etiqueta "Feriado: Natal".
- **Dado** a grade **quando** toco em 01/01 **então** "Sexta, 01/01 · Trabalho", horário, intervalo, "11h trabalhadas" e a etiqueta "Feriado: Confraternização".
- **Dado** um dia selecionado **então** a célula dele tem destaque visual e `aria-pressed="true"`; as outras, `aria-pressed="false"`. Só um dia fica selecionado por vez.
- **Dado** um leitor de tela **quando** troco de dia **então** o detalhe novo é anunciado (`aria-live="polite"`).
- **Dado** que escolhi um dia **quando** o relógio avança (atualização de 30 s) **então** o dia escolhido continua; só o destaque de hoje acompanha o relógio (mesma regra da semana, spec 0002).
- Os dias são botões, usáveis por teclado (Tab e Enter/Espaço).

Erro:

- **Dado** a escala inválida **então** continua só a mensagem de erro do item 1, sem calendário.

## Contrato

Sem API. Peças novas ou alteradas:

- `src/lib/dates.ts`: `formatShortDate(date)` → "14/12", substituindo o `.slice(0, 5)` repetido no `TodayCard`, no `WeekView` e em `formatWeekdayDate`. Também `formatMonthYear` para o título ("Dezembro 2026") e o mês abreviado ("dez"), com nomes fixos no código, como os dias da semana.
- `src/lib/calendar.ts` (funções puras):
  - `calendarWeeks(schedule): WeekDay[][]`: as semanas do período, cada uma com 7 `WeekDay`, reaproveitando `periodWeeks` e `weekDays` de `week.ts`.
  - `initialSelectedDay(schedule, today): IsoDate | null`: hoje se estiver no período, senão `null`.
- `src/components/CalendarView.tsx`: recebe `schedule` e `now`, guarda o dia selecionado em `useState`. O detalhe é um componente interno (`DayDetail`), abaixo da grade, não um modal.
- As horas do dia reaproveitam `shiftWorkedMinutes` e `formatHours` de `hours.ts`; o rótulo lido reaproveita o texto da semana.
- `App`: renderiza `CalendarView` abaixo do `WeekView`.
- Estilos com os tokens de `src/index.css`: grade CSS de 7 colunas, `--color-turno-tint` no dia trabalhado, `--color-feriado` no ponto, borda `--color-turno` em hoje, a mesma etiqueta de feriado do cartão Hoje no detalhe.

## Critérios de aceite

- [x] Grade de 14/12 a 10/01 com cabeçalho Seg a Dom, atravessando dezembro e janeiro, com o mês escrito no primeiro dia da grade e no dia 1.
- [x] Cada dia diz em texto se é trabalho (entrada e saída) ou folga; feriado com o ponto âmbar, explicado na legenda e nomeado no detalhe e no rótulo acessível.
- [x] Tocar num dia mostra o detalhe: data, tipo, horário, intervalo, horas trabalhadas e feriado (só o que se aplica ao dia).
- [x] Abre com hoje selecionado; fora do período, sem seleção e com a instrução em texto.
- [x] Hoje com borda **e** `aria-current="date"`; selecionado com destaque **e** `aria-pressed`.
- [x] Testes unitários de `calendar.ts` e dos formatos novos de `dates.ts`, incluindo virada do ano e período que não começa na segunda.
- [x] Testes de componente: rótulos de trabalho, folga e feriado, seleção inicial (dentro e fora do período), toque num dia e troca de seleção.
- [x] Não muda: cartão Hoje, visão da semana (só troca o `.slice` por `formatShortDate`), validação e mensagem de erro; nenhuma dependência nova.
- [x] Sem rolagem horizontal em 360 px.
- [x] lint, `format:check`, `test:coverage` e build passam.

## Fora do escopo

- Abas Hoje/Semana/Mês e layout de computador: item 5.
- Setas do teclado para andar pela grade (padrão `role="grid"`): Tab e Enter bastam para 28 dias; o item 5 revisa a navegação por teclado.
- Detalhe em modal ou folha que sobe: o painel abaixo da grade é mais simples e não prende o foco.
- Total de horas do mês: a semana já mostra os totais; o período não coincide com um mês.
- Ligar o calendário à semana (tocar num dia abre a semana dele): as telas ficam independentes até o item 5.

## Decisões

Aprovadas pelo Pablo em 14/12/2026:

1. Uma grade contínua de 4 semanas, com o mês escrito no primeiro dia da grade e no dia 1, em vez de um bloco por mês.
2. Horário na célula em duas linhas, "10:00" e "22:00", no mesmo formato HH:MM do resto do site.
3. Feriado na célula com o ponto âmbar e a legenda "● Feriado"; o nome vem no detalhe e no rótulo acessível.
4. Hoje selecionado ao abrir; fora do período, nada selecionado e a instrução em texto.

Na auditoria:

5. A seleção é um anel interno (`box-shadow`), não um contorno: não invade as células vizinhas e continua visível junto com o contorno de foco.
6. O ponto de feriado fica no fluxo da célula, embaixo, para não cobrir o número ("1 jan").
