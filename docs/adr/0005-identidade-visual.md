# 0005. Identidade visual: opção "Cartões"

- **Status:** aceita
- **Data:** 2026-12-13

## Contexto

- A planilha atual confunde por usar cores como única informação (vermelho = folga, laranja = feriado) e misturar todos os funcionários.
- Foram feitos três protótipos (A · Cartões, B · Agenda, C · Relógio) e validados com a usuária.

## Decisão

- A opção A (Cartões) foi escolhida pela usuária por ser simples e intuitiva.
- Nome: Painel de Escala, pensando também na visão futura com gestor.
- Paleta clara com acento petróleo para trabalho, verde para folga e âmbar para feriado, fonte Atkinson Hyperlegible Next. O guia completo está em [docs/marca.md](../marca.md).
- Significado nunca depende só de cor: todo estado tem texto.

## Alternativas

- **B · Agenda:** frase em linguagem natural e agenda contínua; não escolhida.
- **C · Relógio:** tema escuro com relógio de 24h; não escolhida.
- **Nomes Meu Turno e Escala Clara:** o primeiro não serve à visão do gestor; o segundo foi preterido pelo dono do projeto.

## Consequências

- Os tokens de cor e fonte ficam em `src/index.css` e seguem o guia de marca.
- A fonte vem do Google Fonts; se houver preocupação com privacidade ou uso offline, ela pode ser servida pelo próprio site.
- O protótipo usa a escala real e por isso fica fora do repositório público; o guia de marca descreve as telas escolhidas.
