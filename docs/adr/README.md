# Decisões de arquitetura (ADRs)

Cada arquivo registra uma decisão: o contexto, o que foi decidido, as alternativas e as consequências.

| ADR                                                            | Decisão                                                                                |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [0001](0001-stack-do-frontend.md)                              | React + TypeScript + Vite, CSS próprio e nenhuma dependência de produção além do React |
| [0002](0002-escala-em-json-estatico.md)                        | Escala em JSON estático com validação própria                                          |
| [0003](0003-fuso-fixo-sem-biblioteca-de-datas.md)              | Horário de Brasília fixo, com `Intl` e sem biblioteca de datas                         |
| [0004](0004-hospedagem-github-pages-e-privacidade.md)          | GitHub Pages, repositório público e escala real só no secret `ESCALA_JSON`             |
| [0005](0005-identidade-visual.md)                              | Identidade visual da opção "Cartões" e nome Painel de Escala                           |
| [0006](0006-dados-das-colegas-em-arquivo-e-secret-proprios.md) | Colegas num JSON próprio, com exemplo fictício e secret `COLEGAS_JSON`                 |
