# Spec 0001: tela Hoje, destaque "agora / próximo turno"

- **Status:** implementada
- **Item do roadmap:** 2. Destaque "agora / próximo turno" (tela Hoje)

## Objetivo

A funcionária abre o site no celular e, sem procurar, vê se está em turno, em intervalo ou quando é o próximo turno. Deu certo quando o cartão principal responde "e agora?" sem precisar abrir a semana, sempre no horário de Brasília.

## Comportamento

Os exemplos usam a escala fictícia da Ana (`escala.exemplo.json`): turno T1 das 10:00 às 22:00, intervalo das 15:00 às 16:00, trabalho em dias alternados a partir de 14/12 (segunda), feriados 25/12 (folga) e 01/01 (trabalho). O "agora" é sempre em America/Sao_Paulo.

- **Dado** 13/12 às 18:00 (antes do período) **então** o cartão mostra o próximo turno: "Próximo turno · Amanhã, 10:00–22:00".
- **Dado** 14/12 às 09:00 (dia de trabalho, antes do turno) **então** "Próximo turno · Hoje, 10:00–22:00".
- **Dado** 14/12 às 10:00 (início exato) **então** "Trabalhando agora · até 22:00", barra de progresso em 0% com o intervalo marcado.
- **Dado** 14/12 às 12:30 **então** "Trabalhando agora · até 22:00", barra em 2h30 de 12h, intervalo 15:00–16:00 hachurado.
- **Dado** 14/12 às 15:00 ou 15:59 **então** "Em intervalo · volta às 16:00".
- **Dado** 14/12 às 16:00 (fim exato do intervalo) **então** "Trabalhando agora · até 22:00".
- **Dado** 14/12 às 22:00 (fim exato do turno) **então** o turno acabou: "Próximo turno · Quarta, 16/12, 10:00–22:00".
- **Dado** 15/12 às 11:00 (folga) **então** "Folga hoje" e o próximo turno: "Amanhã, 10:00–22:00".
- **Dado** 25/12 às 11:00 (feriado em dia de folga) **então** "Folga hoje", a etiqueta "Feriado: Natal" e o próximo turno: "Amanhã, 10:00–22:00".
- **Dado** 01/01 às 11:00 (feriado em dia de trabalho) **então** "Trabalhando agora · até 22:00" com a etiqueta "Feriado: Confraternização".
- **Dado** 31/12 às 23:00 (virada do ano) **então** "Próximo turno · Amanhã, 10:00–22:00", e o próximo turno é 01/01/2027.
- **Dado** 09/01 às 22:00 (fim do último turno) ou qualquer momento depois **então** "Escala encerrada" com a data de fim do período.
- **Dado** um aparelho configurado em outro fuso (ex.: Lisboa, UTC+0) **quando** são 13:00 em Lisboa (10:00 em Brasília) **então** a tela mostra "Trabalhando agora", não o horário do aparelho.
- **Dado** a escala inválida **então** continua a mensagem de erro do item 1, sem cartão.
- **Dado** a página aberta por muito tempo **quando** o turno começa ou termina **então** o cartão se atualiza sozinho em até 1 minuto, sem recarregar.

Data relativa: "Hoje", "Amanhã" e, a partir de depois de amanhã, dia da semana e data ("Quinta, 17/12"). O ano não aparece: o período tem 4 semanas.

## Contrato

Sem API. Duas peças novas:

- `src/lib/now.ts`: `nowInSaoPaulo(instant: Date): { date: IsoDate; time: ClockTime }`, via `Intl.DateTimeFormat` com `timeZone: 'America/Sao_Paulo'`. É a única função que toca o relógio real; o componente passa `new Date()`.
- `src/lib/status.ts`: `scheduleStatus(schedule, now)` pura, que devolve uma união discriminada:
  - `{ kind: 'working', current: { date, shift }, holiday, elapsedMinutes }` (minutos desde o início do turno);
  - `{ kind: 'onBreak', current, holiday, elapsedMinutes }`;
  - `{ kind: 'upcoming', reason: 'beforeShift' | 'afterShift' | 'dayOff' | 'outsidePeriod', holiday, next: { date, shift } }`;
  - `{ kind: 'finished', periodEnd }`.
- `src/lib/dates.ts`: `relativeDay(date, today)` → "Hoje", "Amanhã" ou "Quinta, 17/12" (nomes dos dias em português fixos no código, sem depender do idioma do aparelho).
- `src/hooks/useNowInSaoPaulo.ts`: lê o relógio a cada 30 s.
- Tela: `src/components/TodayCard.tsx` dentro do `App`, abaixo da linha do período.

Regras de borda: início do turno e fim do intervalo são inclusivos; início do intervalo e fim do turno são exclusivos (às 22:00 o turno já acabou). A comparação é por minuto do dia; segundos são ignorados.

## Critérios de aceite

- [x] Em turno: "Trabalhando agora · até HH:MM", barra de progresso com o intervalo marcado e texto alternativo para leitor de tela (ex.: "2h30 de 12h").
- [x] No intervalo: "Em intervalo · volta às HH:MM".
- [x] Depois do turno, em folga ou feriado: próximo turno com data relativa ("Amanhã", "Quinta, 17/12").
- [x] Antes do período: mostra o primeiro turno. Depois do fim do último turno: "Escala encerrada".
- [x] Feriado aparece em texto, não só em cor, tanto em dia de trabalho quanto em folga.
- [x] Sempre no horário de Brasília, com teste que simula outro fuso.
- [x] Testes unitários fixam o momento e cobrem: antes do período, antes do turno, início exato, em turno, no intervalo (início e fim exatos), fim exato do turno, folga, feriado em folga, feriado em trabalho, virada do ano, depois do fim.
- [x] Teste de componente do cartão em pelo menos um estado de cada tipo.
- [x] Não muda: validação, carregamento e mensagem de erro do item 1; nenhuma dependência nova.
- [x] lint, `format:check`, `test:coverage` e build passam.

## Fora do escopo

- Lista dos próximos dias abaixo do cartão (aparece na tela de referência): fica com a visão da semana, item 3.
- Abas Hoje/Semana/Mês e layout de computador: item 5.
- Contagem regressiva ("faltam 40 min"): não está nos critérios e exigiria atualizar a cada segundo.

## Decisões

Aprovadas pelo Pablo em 14/12/2026:

1. Tom de voz do `docs/marca.md` passa a "direto, calmo e objetivo".
2. Texto do fim: "Escala encerrada em 10/01".
3. "Escala encerrada" aparece assim que acaba o último turno, mesmo com dias de folga ainda no período.
