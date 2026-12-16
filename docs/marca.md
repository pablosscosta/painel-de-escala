# Guia de marca: Painel de Escala

## Posicionamento

Mostra a escala de trabalho: o turno do dia, a semana e o mês.

## Tom de voz

Direto, calmo e objetivo. Fala com a pessoa ("você"), diz o que importa primeiro e nunca culpa quem usa.

| Situação         | Exemplo                                                     |
| ---------------- | ----------------------------------------------------------- |
| Botão            | "Ver semana"                                                |
| Estado principal | "Trabalhando agora · até 20:00"                             |
| Erro             | "Não consegui carregar a escala. Tente atualizar a página." |
| Tela vazia       | "Escala encerrada em 10/01"                                 |

## Cores

Contraste conferido contra o fundo Papel (texto normal pede 4,5:1).

| Token              | Cor       | Papel                              | Contraste                       |
| ------------------ | --------- | ---------------------------------- | ------------------------------- |
| `--color-ink`      | `#1E2830` | texto                              | 13,6:1                          |
| `--color-ink-soft` | `#55606A` | texto secundário                   | 5,9:1                           |
| `--color-paper`    | `#F6F4EF` | fundo                              | —                               |
| `--color-surface`  | `#FFFFFF` | cartões e listas                   | —                               |
| `--color-turno`    | `#1C6B74` | trabalho, acento, cartão principal | 5,6:1 (branco sobre ele: 6,2:1) |
| `--color-folga`    | `#3F7A4A` | folga                              | 4,7:1                           |
| `--color-feriado`  | `#A15C07` | feriado                            | 4,7:1                           |
| `--color-erro`     | `#B3261E` | erros                              | 6,0:1                           |

Tons de apoio: `--color-turno-tint` `#E3F0F0` (fundo de dia trabalhado), `--color-feriado-tint` `#FBEEDC`, `--color-line` `#E2DED5` (bordas). A etiqueta de feriado (`--color-feriado` sobre `--color-feriado-tint`) dá 4,5:1: passa AA no limite, então não clarear o tint nem diminuir o texto.

Barra de abas do celular (sobre `--color-surface`):

| Elemento             | Cores                                      | Contraste |
| -------------------- | ------------------------------------------ | --------- |
| Aba não marcada      | `--color-ink-soft` sobre branco            | 6,4:1     |
| Aba marcada (texto)  | `--color-ink` sobre `--color-turno-tint`   | 12,8:1    |
| Traço da aba marcada | `--color-turno` sobre branco               | 6,2:1     |
| Contorno de foco     | `--color-turno` sobre Papel ou branco      | 5,6:1     |
| Foco dentro da aba   | `--color-turno` sobre `--color-turno-tint` | 5,3:1     |

A seta da semana desativada (`aria-disabled`, opacidade 50%) fica abaixo de 3:1 de propósito: componente inativo é exceção do critério de contraste da WCAG, e o texto do título já diz em qual semana se está.

**Regra:** cor nunca é a única informação. Todo dia diz em texto se é trabalho, folga ou feriado.

## Tipografia

- **Atkinson Hyperlegible Next** (OFL, Google Fonts), pesos 400, 600, 700 e 800. Feita para legibilidade; o zero cortado evita confusão com a letra O.
- Alternativa: `system-ui, sans-serif`.

## Ícone

Círculo com metade cheia (o turno) e metade vazada (a folga), em `public/favicon.svg`. Funciona em uma cor e a 16 px.

## Telas de referência

Protótipo escolhido: opção A (Cartões). Celular com abas Hoje, Semana e Mês; computador com tudo na mesma tela.

- **Hoje:** cartão petróleo com "Trabalhando agora · até 20:00", barra de progresso do turno com o intervalo hachurado, e a lista dos próximos dias.
- **Semana:** setas para trocar de semana, total de horas e uma linha por dia (dia da semana, data, "Trabalho" com horário ou "Folga").
- **Mês:** calendário com o horário escrito nos dias de trabalho, ponto âmbar no feriado e detalhe do dia ao tocar.

**Padrão de interação:** "seta para ver os colegas" igual nas três telas (`<details>` com a mesma seta, sem modal). Hoje: linhas abaixo do cartão; Semana: o próprio dia abre; Mês: linhas no detalhe abaixo da grade, porque a célula é pequena demais para abrir no lugar.
