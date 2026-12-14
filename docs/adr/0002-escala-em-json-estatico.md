# 0002. Escala em JSON estático com validação própria

- **Status:** aceita
- **Data:** 2026-12-13

## Contexto

- A v1 valida a visualização com dados fixos, transcritos da planilha da filial (14/12/2026 a 10/01/2027).
- No futuro, uma importação da planilha vai gerar esses dados; o formato precisa servir aos dois momentos.
- Um dado errado (código de turno inexistente, dia faltando) não pode virar uma tela quebrada ou um horário errado mostrado como certo.

## Decisão

- A escala real fica em `src/data/escala.json`, ignorada pelo git e empacotada no build. No deploy ela vem do secret `ESCALA_JSON` ([ADR 0004](0004-hospedagem-github-pages-e-privacidade.md)).
- O repositório tem `src/data/escala.exemplo.json`, com uma funcionária fictícia. O código importa `@escala`, que o Vite resolve para o arquivo real quando ele existe e para o exemplo nos testes ou sem o real.
- Formato: horário de funcionamento da loja (`storeHours`, abertura e fechamento), definição dos turnos por código (`M1` com entrada, saída e intervalo), lista de feriados e um registro por dia com o código do turno ou `null` para folga.
- O feriado é informação a mais sobre o dia, não um tipo de dia: um dia pode ser trabalho e feriado ao mesmo tempo (25/12).
- A validação é escrita à mão e testada: todo dia do período aparece uma vez, todo código existe, o intervalo fica dentro do turno e o turno fica dentro do horário da loja. Erro de validação mostra uma mensagem clara.
- A mesma validação roda no deploy (`npm run validate:escala`) antes do build: uma escala real inválida para o deploy em vez de chegar ao site como mensagem de erro.

## Alternativas

- **Zod para validar:** resolve bem, mas é uma dependência para um formato pequeno; vale reavaliar quando a importação da planilha chegar.
- **Dados direto em TypeScript:** os tipos ajudariam, mas o JSON é o formato que a importação vai produzir e testa o caminho real de validação.
- **Backend ou planilha online:** fora do escopo da v1.

## Consequências

- Atualizar a escala exige editar o JSON e publicar de novo.
- A validação precisa de testes para cada regra.
- Os testes usam sempre o exemplo, para não dependerem de dado real. Os totais da escala real são conferidos à mão contra a planilha.
