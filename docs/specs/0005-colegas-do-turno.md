# Spec 0005: colegas do turno

- **Status:** implementada
- **Item do roadmap:** v2 · 6. Colegas do turno (primeiro passo de "outros funcionários")

## Objetivo

A funcionária abre a tela Hoje e, logo abaixo do cartão do turno destacado (o que está em andamento ou o próximo), descobre quem mais trabalha naquele dia. Deu certo quando ela responde "quem trabalha comigo?" sem abrir a planilha, vendo só o primeiro nome e o horário de cada colega, e quando nenhum dado real das colegas entra no git.

## Comportamento atual

- A tela Hoje (`TodayCard`, spec 0001) mostra um destes estados: "Trabalhando agora", "Em intervalo", "Próximo turno" (com o motivo: antes do turno, depois do turno, folga ou fora do período) ou "Escala encerrada".
- Só existe a escala da funcionária (`@escala` → `escala.json` ou `escala.exemplo.json`), validada por `validateSchedule` ao carregar e por `npm run validate:escala` no deploy.

## Dados: arquivo novo `colegas.json`

As escalas das colegas vêm da mesma planilha, mas o site só precisa saber em que horário cada uma trabalha em cada dia. Por isso a estrutura é mais simples que a de `escala.json`: sem intervalo, sem feriados, sem cobertura obrigatória de todos os dias.

```json
{
  "shifts": {
    "A": { "start": "08:00", "end": "16:00" },
    "F": { "start": "14:00", "end": "22:00" },
    "M": { "start": "08:00", "end": "10:00" }
  },
  "colleagues": [
    { "firstName": "Bruno", "days": { "2026-12-14": "A", "2026-12-16": "F" } },
    { "firstName": "Elisa", "days": { "2026-12-14": "M" } }
  ]
}
```

- `shifts`: tabela própria de turnos por código, como na planilha. É separada da tabela de `escala.json` porque as colegas fazem turnos que a funcionária não faz.
- `colleagues[].days`: mapa data → código do turno. Dia ausente é folga (ou dia sem informação); não precisa listar todos os dias.
- Período e horário da loja não se repetem: vêm de `escala.json`.

Arquivos e alias, no mesmo modelo de `@escala` (ADR 0002/0004):

- `src/data/colegas.json`: dados reais, ignorado pelo git.
- `src/data/colegas.exemplo.json`: colegas fictícias da Ana, versionado e usado sempre nos testes.
- Alias `@colegas`: o Vite resolve para o real se existir, senão para o exemplo.
- Deploy: secret novo `COLEGAS_JSON` (ver "Decisões"), escrito em `src/data/colegas.json` antes do build; o deploy falha se ele estiver vazio, em vez de publicar as colegas fictícias.

## Quem aparece

**Toda colega escalada no mesmo dia do turno destacado**, em qualquer horário, mesmo que os turnos não cheguem a se cruzar (decisão do Pablo em 15/12/2026). O dia é o do turno em andamento ("Trabalhando agora" e "Em intervalo") ou o do próximo turno ("Próximo turno"). A funcionária não entra na lista.

Ordem: pela hora de entrada e, empatando, pelo primeiro nome (ordem alfabética do português, `localeCompare('pt-BR')`).

## Como aparece

Abaixo do cartão Hoje, fora dele, uma linha que expande e recolhe (`<details>`/`<summary>` nativo), começando recolhida:

```
▸ Quem trabalha com você hoje · 3 pessoas
```

Expandida:

```
▾ Quem trabalha com você hoje · 3 pessoas
   08:00–16:00  Bruno
   08:00–10:00  Elisa
   14:00–22:00  Davi
```

- O dia segue a data relativa do cartão: "hoje", "amanhã" ou "na quarta, 16/12".
- O horário vem antes do nome, alinhado em coluna, porque a lista é ordenada por ele e os turnos são diferentes entre si.
- Sem nenhuma colega no dia: só o texto "Ninguém mais trabalha hoje.", sem seta (não há o que expandir).
- `colegas.json` inválido: só o texto "Não consegui carregar quem trabalha com você.", sem seta; os erros vão para o console.
- "Escala encerrada": nada aparece.

### Avaliação de design (designer de produto e dev front-end)

A sugestão do Pablo (linha abaixo do cartão com seta para expandir, ordenada por entrada e nome) foi mantida, com três ajustes:

1. **Texto "Quem trabalha com você hoje" no lugar de "Funcionários nesse turno".** Com a regra do dia inteiro, "nesse turno" promete algo que a lista não cumpre (aparece quem sai antes de ela chegar). "Funcionários" é linguagem de sistema e o guia de marca pede falar com a pessoa ("você"). E, quando o turno destacado é amanhã ou outro dia, o texto precisa dizer qual dia.
2. **Quantidade no resumo ("· 3 pessoas").** Recolhida, a linha já responde "tem gente comigo?" e ajuda a decidir se vale abrir.
3. **`<details>` nativo em vez de botão próprio.** Teclado (Enter/Espaço), leitor de tela anunciando "recolhido/expandido" e toque funcionam sem JavaScript. A seta é desenhada em CSS e gira ao abrir, sem animação quando `prefers-reduced-motion` está ativo. A linha inteira é o alvo de toque (mínimo 44 px de altura), com o contorno de foco do guia.

Visual: texto em `--color-ink` sobre o fundo Papel, sem cartão nem sombra, para não competir com o cartão principal (que continua sendo a única coisa "ousada" da tela). A lista expandida usa `--color-surface` com borda `--color-line`, como a lista da semana. Nenhuma cor nova.

Alternativas consideradas:

- **Lista sempre aberta abaixo do cartão:** um toque a menos, mas numa loja com 8 a 10 pessoas no dia empurra o resto da tela e tira o foco do "e agora?". Recolhida com a contagem resolve os dois.
- **Nomes no próprio cartão ("Com Bruno, Elisa e mais 1"):** cabe pouco no celular e mistura duas perguntas no cartão principal.

A seção de colegas continua montada ao trocar de aba (como as outras telas), então aberta ou fechada se mantém até recarregar a página.

## Cenários

Exemplos com a funcionária fictícia Ana (T1, 10:00–22:00) e o `colegas.exemplo.json` proposto:

| Colega | Dias e turnos                                                        |
| ------ | -------------------------------------------------------------------- |
| Bruno  | A 08:00–16:00 em 14/12, 16/12, 18/12 e 22/12; F 14:00–22:00 em 28/12 |
| Davi   | F 14:00–22:00 em 14/12, 16/12 e 24/12; A em 01/01                    |
| Elisa  | M 08:00–10:00 em 14/12 (sai quando a Ana chega); F em 22/12 e 01/01  |
| Fábio  | F em 15/12 e A em 17/12 (dias de folga da Ana)                       |

- **Dado** 14/12 às 12:00 (Ana trabalhando) **então** abaixo do cartão aparece "Quem trabalha com você hoje · 3 pessoas", recolhido.
- **Dado** a linha recolhida **quando** toco nela (ou aperto Enter com foco nela) **então** ela expande e mostra Bruno (08:00–16:00), Elisa (08:00–10:00) e Davi (14:00–22:00), nessa ordem. Elisa aparece mesmo sem cruzar o turno da Ana.
- **Dado** a linha expandida **quando** toco de novo **então** ela recolhe.
- **Dado** 14/12 às 15:30 (intervalo) ou 09:00 (antes do turno) **então** a mesma linha de 14/12, com "hoje".
- **Dado** 15/12 às 11:00 (folga da Ana) **então** a linha é do próximo turno: "Quem trabalha com você amanhã · 2 pessoas" (Bruno e Davi). Fábio, que trabalha só no dia da folga, não aparece.
- **Dado** 16/12 às 22:00 (turno acabou) **então** a linha diz "na sexta, 18/12 · 1 pessoa" (singular).
- **Dado** um dia destacado sem nenhuma colega (ex.: 20/12) **então** "Ninguém mais trabalha no domingo, 20/12.", sem seta.
- **Dado** "Escala encerrada" **então** nada de colegas aparece.
- **Dado** `colegas.json` inválido **então** o cartão Hoje, a Semana e o Mês continuam iguais; abaixo do cartão aparece "Não consegui carregar quem trabalha com você." e o console lista os erros.
- **Dado** leitor de tela **então** o resumo é lido com o estado ("recolhido"/"expandido") e a lista é um `<ul>` em que cada item é lido como "Bruno, das 08:00 às 16:00".
- **Dado** 360 px de largura **então** a linha quebra sem rolagem horizontal.

## Validação

Função nova `validateColleagues(data, schedule)` em `src/lib/validateColleagues.ts`, no mesmo estilo de `validateSchedule` (escrita à mão, duas passagens, junta todos os erros). Recebe a escala já validada porque usa o período e o horário da loja dela.

Regras:

- `shifts`: objeto com ao menos um código; cada turno com `start` e `end` em HH:MM, saída depois da entrada, dentro do horário da loja da escala.
- `colleagues`: lista (pode ser vazia); cada colega com `firstName` não vazio (sem espaços nas pontas; nome composto, como "Ana Paula", é aceito; cabe a quem monta o arquivo pôr só o primeiro nome) e `days` como objeto.
- Cada data em `days` no formato AAAA-MM-DD, dentro do período da escala, e cada código existente em `shifts`.
- Campos a mais são ignorados, como em `validateSchedule`.

Script `npm run validate:escala [escala] [colegas]`: passa a validar os dois arquivos, primeiro a escala (padrão `src/data/escala.json`) e, se ela for válida, as colegas (padrão `src/data/colegas.json`). Sai com erro se qualquer um for inválido ou faltar. O `deploy.yml` escreve os dois secrets e roda o mesmo comando, sem passo novo de validação.

## Contrato

Sem API.

- `src/lib/colleagues.ts`: tipos `ColleagueShift`, `Colleague`, `ColleagueRoster` e a função pura `colleaguesOnDate(roster, date): { firstName, start, end }[]`, ordenada.
- `src/lib/validateColleagues.ts`: `validateColleagues(data, schedule): { ok: true, roster } | { ok: false, errors }`.
- `src/data/loadColleagues.ts`: valida e registra os erros no console, como `loadSchedule`.
- `src/main.tsx` / `App`: carrega `@colegas` e passa o resultado para a tela Hoje.
- `src/components/DayColleagues.tsx`: a linha expansível, abaixo do `TodayCard`, usando a data de `current` ou `next` do status.

## Critérios de aceite

- [x] Nos estados "Trabalhando agora", "Em intervalo" e "Próximo turno", abaixo do cartão Hoje aparece "Quem trabalha com você {hoje | amanhã | na quarta, 16/12} · N pessoa(s)", recolhido.
- [x] Expandido, lista horário e primeiro nome de toda colega escalada no dia do turno destacado, em qualquer horário, ordenada pela entrada e pelo nome.
- [x] Sem colegas no dia: "Ninguém mais trabalha …", sem seta. Em "Escala encerrada": nada.
- [x] `colegas.json` inválido não derruba a escala: mensagem curta abaixo do cartão e erros no console.
- [x] Funciona com teclado e leitor de tela (`<details>`/`<summary>`), alvo de toque de 44 px, sem rolagem horizontal em 360 px, sem cor nova.
- [x] `validateColleagues` cobre: estrutura errada, nome vazio, data inválida ou fora do período, código inexistente, turno fora do horário da loja ou com saída antes da entrada.
- [x] `npm run validate:escala` valida os dois arquivos e falha se qualquer um for inválido ou faltar.
- [x] Deploy usa o secret `COLEGAS_JSON` e falha se ele estiver vazio; `src/data/colegas.json` no `.gitignore`.
- [x] Testes usam só `colegas.exemplo.json` e dados fictícios.
- [x] Não muda: estados, textos e validação da escala da funcionária; Semana e Mês; nenhuma dependência nova.
- [x] lint, `format:check`, `test:coverage` e build passam.

## Fora do escopo

- Colegas na Semana, no Mês e no detalhe do dia: o pedido foi só o turno destacado.
- Mostrar quem está no intervalo agora ou quem já saiu: o arquivo das colegas não tem intervalo.
- Lembrar se a lista estava aberta depois de recarregar a página.
- Gerar `colegas.json` a partir da planilha: a leitura da planilha continua fora (visão futura).
- Termos de aceite ou controle de acesso para os nomes das colegas: o ambiente ainda é controlado; volta se a demanda crescer.

## Decisões

Do Pablo, em 15/12/2026:

1. JSON separado, só primeiro nome, escopo só no turno destacado.
2. Aparece toda colega escalada no mesmo dia, mesmo sem cruzar o horário.
3. Linha abaixo do cartão com seta para expandir, ordenada pela entrada e pelo nome (com os ajustes da avaliação de design acima).

Aprovadas pelo Pablo junto com a spec, em 15/12/2026:

4. **Secret separado (`COLEGAS_JSON`)**, não o mesmo `ESCALA_JSON`: cada secret continua sendo a cópia exata de um arquivo (`gh secret set X < arquivo`), dá para atualizar as colegas sem mexer na escala da funcionária e o formato de `escala.json` não muda. Registrar em ADR 0006 (dados das colegas: arquivo e secret próprios, só primeiro nome).
5. **Deploy falha sem `COLEGAS_JSON`**, como com `ESCALA_JSON`: publicar colegas fictícias ao lado da escala real seria pior que não publicar.

6. **Nome composto é aceito** ("Ana Paula"): a validação só exige nome não vazio.
7. **Primeiro nome repetido no mesmo dia fica como está**: o horário ao lado diferencia; volta se causar confusão.
