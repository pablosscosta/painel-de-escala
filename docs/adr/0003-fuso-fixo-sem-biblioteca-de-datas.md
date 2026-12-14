# 0003. Fuso fixo em America/Sao_Paulo, sem biblioteca de datas

- **Status:** aceita
- **Data:** 2026-12-13

## Contexto

- A tela principal depende do "agora": em turno, em intervalo, ou qual é o próximo turno.
- O horário da escala é o da loja, mesmo que o aparelho esteja em outro fuso.
- O Brasil não tem horário de verão desde 2019, e todos os turnos da v1 começam e terminam no mesmo dia.

## Decisão

- Datas e horas da escala ficam como texto local (`2026-12-15`, `08:00`).
- O "agora" é obtido em America/Sao_Paulo com `Intl.DateTimeFormat` e comparado como texto ou minutos do dia.
- Essa lógica fica em funções puras que recebem o "agora" como parâmetro, para os testes fixarem qualquer momento.

## Alternativas

- **date-fns-tz ou Luxon:** resolvem fusos em geral, mas são dependência para um caso de um fuso só.
- **Temporal (API nativa):** seria a escolha natural, mas o suporte ainda não é garantido em todos os navegadores de celular.
- **Usar o fuso do aparelho:** mostraria horários errados em aparelho configurado em outro fuso.

## Consequências

- Testes obrigatórios para os casos de borda: antes do início, durante o intervalo, depois do fim do turno, virada do ano, antes e depois do período.
- Turnos que passam da meia-noite não são suportados; se aparecerem, esta ADR precisa ser revista.
