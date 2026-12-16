# Spec 0006: colegas na Semana e no Mês

- **Status:** implementada
- **Item do roadmap:** v2 · 8. Colegas na Semana e no Mês

## Objetivo

A funcionária quer saber quem trabalha e quem está de folga em qualquer dia do período, não só no dia do turno destacado da tela Hoje. Deu certo quando, na Semana ou no Mês, ela toca num dia e vê as mesmas duas linhas da Hoje ("quem trabalha" e "quem está de folga"), com a mesma seta, sem perder o layout atual de nenhuma das duas telas.

## Comportamento atual

- **Hoje** (specs 0001 e 0005, roadmap 6 e 7): abaixo do cartão, `DayColleagues` mostra duas linhas `<details>` recolhidas, "Quem trabalha com você {dia} · N pessoas" e "Quem está de folga {dia} · N pessoas", para o dia do turno destacado. Lista vazia vira texto sem seta; `colegas.json` inválido vira só "Não consegui carregar quem trabalha com você."; "Escala encerrada" não mostra nada.
- **Semana** (spec 0002): sete linhas por semana (data, "Trabalho" com horário ou "Folga", etiqueta de feriado). As linhas não são interativas.
- **Mês** (spec 0003): grade de botões; o dia tocado aparece no painel "Detalhe do dia", abaixo da grade (horário, intervalo, horas, feriado). O modal foi recusado ali.
- **Computador** (spec 0004): sem abas; Hoje + Semana numa coluna e Mês na outra.

## Novo comportamento

Padrão de interação único nas três telas: **uma seta para ver os colegas**. Sem modal (decisão do Pablo com o designer e o dev front-end: incoerente com a spec 0003, o "voltar" do Android sairia do site, custo de foco e acessibilidade, conteúdo pequeno).

### Mês

O `DayDetail` ganha, abaixo do que já mostra, as mesmas duas linhas expansíveis da Hoje (reaproveitando o componente das linhas), para o dia selecionado. Elas começam recolhidas a cada dia escolhido.

### Semana

Cada dia do período vira expansível com a mesma seta (`<details name="semana-dia">` nativo, um dia aberto por vez, sem JS):

```
▸ Seg, 14/12          Trabalho · 10:00–22:00
▾ Ter, 15/12          Folga
    ▸ Quem trabalha · 1 pessoa
    ▸ Quem também está de folga · 3 pessoas
▸ Qua, 16/12          Trabalho · 10:00–22:00
```

- Fechada, a linha fica igual à de hoje (mesmos textos, mesma altura, alvo de toque perto de 44 px); só ganha a seta.
- Aberta, as duas linhas aparecem logo abaixo do dia, dentro da mesma linha da lista. Abrir outro dia fecha o anterior (onde o navegador suporta `name`; nos antigos, vários abrem juntos, sem quebrar nada).
- Trocar de semana fecha o dia aberto.

### Textos das linhas

Na Semana e no Mês a data já está logo acima (linha do dia ou título do detalhe), então as linhas não repetem o dia.

| Dia dela      | Linha de cima                        | Linha de baixo                          |
| ------------- | ------------------------------------ | --------------------------------------- |
| Trabalho      | "Quem trabalha com você · N pessoas" | "Quem está de folga · N pessoas"        |
| Folga/feriado | "Quem trabalha · N pessoas"          | "Quem também está de folga · N pessoas" |
| Vazio (trab.) | "Ninguém mais trabalha nesse dia."   | "Ninguém de folga nesse dia."           |
| Vazio (folga) | "Ninguém trabalha nesse dia."        | "Ninguém mais está de folga nesse dia." |

A tela Hoje não muda: o dia destacado lá é sempre de trabalho e o texto continua com "hoje", "amanhã" ou "na quarta, 16/12".

### Computador

Semana e Mês aparecem lado a lado. Para o detalhe não se repetir, no computador **só o Mês mostra as colegas**: a Semana fica como está hoje, sem seta. O detalhe do Mês está na coluna ao lado, à vista, e um clique na grade leva a ele.

Ao abrir a página, o Mês começa no dia de hoje, então as linhas da Hoje e as do detalhe podem mostrar o mesmo dia. Fica assim: cada tela responde a uma pergunta (o turno destacado e o dia escolhido), e a coincidência some no primeiro clique na grade.

O detalhe do Mês continua sendo uma região `aria-live`: ao escolher um dia, o leitor de tela também lê os resumos das duas linhas (recolhidas). É o conteúdo do dia, então fica.

### Arquivo de colegas inválido

Segue a Hoje: no lugar das duas linhas, só "Não consegui carregar quem trabalha com você.".

- **Mês:** a frase aparece no detalhe do dia, abaixo do horário.
- **Semana:** os dias ficam sem seta (a tela volta a ser a de antes). Abrir um dia só para ler um erro seria um toque perdido, e repetir a frase em sete linhas polui; a Hoje e o Mês já avisam.

## Cenários

Com a funcionária fictícia Ana e o `colegas.exemplo.json` (Bruno, Davi, Elisa e Fábio):

- **Dado** a Semana de 14/12 no celular **então** as sete linhas têm os mesmos textos de hoje e cada uma tem a seta, recolhida.
- **Dado** a Semana **quando** toco em "Seg, 14/12" **então** aparecem "Quem trabalha com você · 3 pessoas" e "Quem está de folga · 1 pessoa", recolhidas; abrindo a primeira, Bruno 08:00–16:00, Elisa 08:00–10:00, Davi 14:00–22:00.
- **Dado** 14/12 aberto **quando** toco em "Ter, 15/12" **então** 14/12 fecha e 15/12 abre com "Quem trabalha · 1 pessoa" (Fábio) e "Quem também está de folga · 3 pessoas" (Bruno, Davi, Elisa).
- **Dado** "Dom, 20/12" (Ana trabalha, ninguém mais) **então** "Ninguém mais trabalha nesse dia." sem seta e "Quem está de folga · 4 pessoas".
- **Dado** o Mês **quando** toco em 15/12 **então** o detalhe mostra "Ter, 15/12 · Folga" e, abaixo, as mesmas duas linhas do cenário anterior, recolhidas.
- **Dado** o Mês com um dia de feriado (25/12) **então** o detalhe mostra o feriado e, abaixo, as linhas.
- **Dado** a semana de 07/01 a 13/01 **então** os dias fora do período (11 a 13/01) continuam sem seta.
- **Dado** `colegas.json` inválido **então** a Semana fica sem setas, o detalhe do Mês mostra "Não consegui carregar quem trabalha com você." e o console lista os erros (como hoje).
- **Dado** o computador (≥ 60rem) **então** a Semana não tem seta e o detalhe do Mês mostra as linhas.
- **Dado** teclado **então** Tab chega a cada dia da Semana, Enter/Espaço abre e fecha, e Tab segue para as linhas de dentro; o leitor de tela anuncia "recolhido/expandido".
- **Dado** 360 px **então** nada de rolagem horizontal, com um dia aberto e as linhas expandidas.

## Contrato

Sem API, sem arquivo, secret ou validação novos.

- `src/components/ColleagueLines.tsx` (novo): as duas linhas para um dia qualquer (`roster`, `date`, textos), usadas pela Hoje, pela Semana e pelo Mês.
- `src/lib/colleagueTexts.ts` (novo): os textos (`highlightedDayText` para a Hoje, `pickedDayText` para Semana e Mês) e a mensagem de erro.
- `WeekView` recebe `roster: ColleagueRoster | null`; `null` (computador ou arquivo inválido) deixa os dias sem seta. `CalendarView` recebe `colleagues: ColleaguesResult`.
- `App` passa os dados às duas telas.
- `src/index.css`: seta da linha do dia na Semana (mesma seta das linhas da Hoje, sem cor nova).
- `docs/marca.md`: uma linha sobre o padrão "seta para ver os colegas" nas três telas e o painel só no Mês.

## Critérios de aceite

- [x] Mês: o detalhe de qualquer dia do período mostra as duas linhas, com os textos da tabela, recolhidas.
- [x] Semana (celular): cada dia do período é um `<details name>` com seta; fechado, textos e altura iguais aos de hoje; aberto, as duas linhas abaixo do dia; um aberto por vez.
- [x] Textos de dia de trabalho, de folga e de lista vazia conforme a tabela; tela Hoje sem mudança.
- [x] Computador: Semana sem seta; colegas só no detalhe do Mês.
- [x] `colegas.json` inválido: Mês com a mensagem da Hoje; Semana sem seta.
- [x] Teclado, leitor de tela, 44 px, sem rolagem horizontal em 360 px, sem cor nova, sem dependência nova.
- [x] Não muda: dados, validação, textos de Hoje, totais da Semana, navegação entre semanas, seleção do Mês.
- [x] `docs/marca.md` com o padrão de interação; item 8 no `ROADMAP.md`.
- [x] Testes com os exemplos fictícios; lint, `format:check`, `test:coverage` e build passam.

## Fora do escopo

- Modal ou folha que sobe: recusado (ver "Novo comportamento").
- Contagem de colegas na linha fechada da Semana: a linha fechada fica igual à de hoje (decisão 2).
- Ligar a Semana ao Mês no computador (clicar no dia da Semana selecionar no Mês): estado compartilhado entre telas, mais código para pouco ganho.
- Lembrar o dia aberto depois de recarregar a página.

## Decisões

Do Pablo, em 16/12/2026, aprovando a spec:

1. **Textos** da tabela: "Quem trabalha" e "Quem também está de folga" no dia de folga dela, sem repetir o dia. Ela mesma não entra na lista de folga (a lista vem só do `colegas.json`, como no item 7); o "também" é que a inclui.
2. **Sem contagem** na linha fechada da Semana.
3. **Computador:** colegas só no detalhe do Mês; Semana sem seta.
4. **Arquivo inválido:** Mês com a mensagem da Hoje; Semana sem seta.
