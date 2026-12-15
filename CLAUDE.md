# Painel de Escala

## Objetivo

Mostrar a escala de trabalho de forma clara, principalmente no celular: o turno de agora, a semana e o mês.
A v1 só mostra a escala de uma funcionária de forma mais clara (dados fixos de 14/12/2026 a 10/01/2027), sem login nem gestão.
Visão futura: importar a planilha, vários funcionários, gestor que vê e gerencia todos.

## Privacidade

- Repositório público. A escala real e o nome da funcionária nunca entram no git: ficam em `src/data/escala.json` (ignorado) e no secret `ESCALA_JSON` (ADR 0004). As colegas seguem o mesmo modelo: `src/data/colegas.json` (ignorado) e o secret `COLEGAS_JSON` (ADR 0006).
- Tudo o que vai para o repositório usa a funcionária fictícia de `src/data/escala.exemplo.json` e as colegas fictícias de `src/data/colegas.exemplo.json`.
- Nunca citar a rede ou a filial em código, docs ou telas. Só o primeiro nome aparece no site.
- O site tem `noindex` na meta tag do `index.html`. Não remover.

## Stack

- React 19 + TypeScript strict + Vite; Node 24 (`.nvmrc`).
- TypeScript fixado em `~6.0` (compatibilidade com o typescript-eslint, ver ADR 0001).
- CSS próprio com tokens em `src/index.css` (guia em `docs/marca.md`). Sem Tailwind, sem biblioteca de componentes.
- Nenhuma dependência de produção além do React; datas com `Intl` no fuso America/Sao_Paulo (ADR 0003).
- Vitest + Testing Library; ESLint + Prettier.

## Comandos

- `npm run dev`: servidor local em http://localhost:5173/painel-de-escala/
- `npm run lint` · `npm run format` · `npm run format:check`
- `npm test` (modo watch) · `npm run test:coverage` (piso de 70%)
- `npm run build` · `npm run preview`
- `npm run validate:escala [escala] [colegas]`: valida a escala e as colegas com as regras do site (padrão: `src/data/escala.json` e `src/data/colegas.json`)

## Arquitetura

- Dados: o código importa `@escala` e `@colegas`; o Vite resolve cada um para o arquivo real em `src/data/` se existir, senão para o `.exemplo.json`. Testes usam sempre os exemplos. Validados ao carregar (ADR 0002, 0006).
- `src/lib/`: funções puras de data e escala. Recebem o "agora" como parâmetro, para os testes fixarem o momento.
- `src/components/`: telas Hoje (com a linha das colegas do dia), Semana, Mês e detalhe do dia.
- Celular: abas embaixo. Desktop: tudo na mesma tela.

## Docs

- `docs/ROADMAP.md`: MVP com critérios de aceite.
- `docs/adr/`: decisões de arquitetura.
- `docs/marca.md`: identidade visual e tom de voz.

## Deploy

GitHub Pages pelo `.github/workflows/deploy.yml` (push na `main` que muda código). O workflow escreve a escala real do secret `ESCALA_JSON` e as colegas do secret `COLEGAS_JSON` antes do build e falha se algum estiver vazio ou inválido. Atualizar: `npm run validate:escala`, depois `gh secret set ESCALA_JSON < src/data/escala.json` e/ou `gh secret set COLEGAS_JSON < src/data/colegas.json` e rodar o deploy.
