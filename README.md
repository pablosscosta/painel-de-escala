# Painel de Escala

Mostra a escala de trabalho: o turno do dia, a semana e o mês.

[![CI](https://github.com/pablosscosta/painel-de-escala/actions/workflows/ci.yml/badge.svg)](https://github.com/pablosscosta/painel-de-escala/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

## Demonstração

O site publicado mostra a escala real de uma pessoa, por isso o link não é divulgado ([ADR 0004](docs/adr/0004-hospedagem-github-pages-e-privacidade.md)). Para ver o app com uma escala fictícia, siga [Como rodar localmente](#como-rodar-localmente). No celular, as telas ficam em abas embaixo; no computador, aparecem juntas.

## Funcionalidades

Mostra a escala de uma funcionária, a partir de dados fixos:

- **Hoje:** o turno de agora ou o próximo, com o intervalo, quem mais trabalha naquele dia (só o primeiro nome e o horário) e quem está de folga.
- **Semana:** os 7 dias com horário, folgas e total de horas; no celular, cada dia abre com uma seta e mostra quem trabalha e quem está de folga.
- **Mês:** calendário do período, com o detalhe de cada dia, inclusive quem trabalha e quem está de folga.
- **Celular e computador:** abas Hoje, Semana e Mês no celular; tudo na mesma tela no computador. Funciona só com teclado e tem contraste AA.

Os critérios de aceite de cada item estão no [ROADMAP](docs/ROADMAP.md).

## Tecnologias

| Tecnologia                   | Por quê                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| React 19 + TypeScript strict | Componentes testáveis e tipos que pegam erro de dado cedo                                                    |
| Vite                         | Build rápido de site estático, sem backend                                                                   |
| CSS próprio com tokens       | 3 telas simples; a identidade visual fica explícita em `src/index.css`                                       |
| `Intl.DateTimeFormat`        | Horário de Brasília sem biblioteca de datas ([ADR 0003](docs/adr/0003-fuso-fixo-sem-biblioteca-de-datas.md)) |
| Vitest + Testing Library     | Testes de comportamento, com piso de 70% de cobertura                                                        |
| ESLint + Prettier            | Lint com regras estritas de tipo e formatação automática                                                     |

## Arquitetura

```mermaid
flowchart LR
  J[escala.json] --> V[Validação]
  C[colegas.json] --> V
  V --> L[Funções de escala e data]
  N[Agora em America/Sao_Paulo] --> L
  L --> T[Telas: Hoje, Semana, Mês]
```

A escala e as colegas ficam em JSONs empacotados no build e é validada ao carregar ([ADR 0002](docs/adr/0002-escala-em-json-estatico.md)). As regras de horário ficam em funções puras que recebem o "agora" como parâmetro, o que deixa os testes fixarem qualquer momento. Não há backend: o site é estático.

## Como rodar localmente

Pré-requisito: Node 24 (veja `.nvmrc`). Não há variáveis de ambiente: sem os arquivos `src/data/escala.json` e `src/data/colegas.json`, o app usa os fictícios `escala.exemplo.json` e `colegas.exemplo.json` da mesma pasta.

```bash
npm ci
npm run dev
```

Abra http://localhost:5173/painel-de-escala/.

Para conferir a escala e as colegas reais antes de publicar (o deploy roda a mesma checagem e para se ela falhar):

```bash
npm run validate:escala
```

## Testes

```bash
npm run test:coverage
```

Os testes usam Vitest + Testing Library e falham abaixo de 70% de cobertura. Cobrem cada regra de validação da escala e das colegas, os totais de horas por semana do exemplo, os estados da tela Hoje em momentos fixos (inclusive outro fuso), a lista de colegas do dia (na Hoje, na Semana e no Mês), a navegação da semana, o calendário com o detalhe do dia, as abas do celular (teclado e estado de cada tela) e a mensagem de erro. O CI roda lint, formatação, testes com cobertura, a validação do exemplo e build a cada pull request e a cada push na `main`. O deploy no GitHub Pages roda a cada push na `main` que muda código (mudanças só em documentação não publicam).

## Decisões e aprendizados

- **Sem backend na v1:** o objetivo é validar a visualização; dados fixos em JSON bastam e já usam o formato que a importação da planilha vai gerar ([ADR 0002](docs/adr/0002-escala-em-json-estatico.md)).
- **Fuso fixo, não o do aparelho:** a escala segue o horário da loja; o "agora" é calculado em America/Sao_Paulo ([ADR 0003](docs/adr/0003-fuso-fixo-sem-biblioteca-de-datas.md)).
- **Cor nunca sozinha:** a planilha original usa só cores para folga e feriado; aqui todo estado tem texto ([ADR 0005](docs/adr/0005-identidade-visual.md)).
- **Dados reais fora do repositório:** o código é público, mas a escala real entra só no deploy, por um secret do GitHub; o repositório usa uma funcionária fictícia ([ADR 0004](docs/adr/0004-hospedagem-github-pages-e-privacidade.md)). As colegas seguem o mesmo modelo, com arquivo e secret próprios ([ADR 0006](docs/adr/0006-dados-das-colegas-em-arquivo-e-secret-proprios.md)).

## Próximos passos

Os 5 itens da v1 estão prontos, e a v2 começou pelas colegas do turno. Depois: importar a planilha, vários funcionários e a visão do gestor ([ROADMAP](docs/ROADMAP.md)).

## Licença

[MIT](LICENSE).

## Autor

**Pablo Costa**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-pablosilva013-0A66C2)](https://www.linkedin.com/in/pablosilva013)
[![GitHub](https://img.shields.io/badge/GitHub-pablosscosta-181717?logo=github&logoColor=white)](https://github.com/pablosscosta)
[![Portfólio](https://img.shields.io/badge/Portf%C3%B3lio-acessar-0F766E?logo=netlify&logoColor=white)](https://portfolio-pablosscosta.netlify.app/)
