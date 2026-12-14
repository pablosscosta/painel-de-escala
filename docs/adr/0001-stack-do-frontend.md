# 0001. Stack do frontend

- **Status:** aceita
- **Data:** 2026-12-13

## Contexto

- A v1 mostra a escala de uma funcionária a partir de dados fixos: não há backend, login nem escrita de dados.
- O uso principal é no celular, mas a tela precisa funcionar bem no computador.
- A visão futura (importar a planilha, vários funcionários, gestor) vai pedir componentes reutilizáveis e testes de comportamento.

## Decisão

- React 19 + TypeScript strict + Vite, publicado como site estático.
- TypeScript fixado em `~6.0`: o `typescript-eslint` ainda depende da API em JavaScript do compilador, que a versão 7 (nativa) não oferece igual.
- ESLint (`strictTypeChecked`) + Prettier; Vitest + Testing Library com piso de 70% de cobertura.
- CSS próprio com variáveis (tokens da marca), sem Tailwind nem biblioteca de componentes.
- Nenhuma dependência de produção além do React: abas com estado local e hash na URL, sem roteador.

## Alternativas

- **HTML + JavaScript sem framework:** atenderia a v1, mas as telas de semana e mês e a evolução para vários funcionários ficariam mais difíceis de organizar e testar.
- **Tailwind ou biblioteca de componentes:** para 3 telas simples, o CSS próprio com tokens é menor e deixa a identidade visual explícita.
- **React Router:** são só 3 abas; o hash na URL cobre o link direto para uma aba.

## Consequências

- Mesma base do `whatsapp-link-generator`, o que facilita reaproveitar configuração e padrões.
- Quando houver telas com rotas reais (gestor, por funcionário), o roteador volta a ser avaliado.
- O TypeScript 7 fica para quando o `typescript-eslint` suportá-lo.
