# Spec 0004: layout responsivo e acessível + deploy

- **Status:** implementada
- **Item do roadmap:** 5. Layout responsivo e acessível + deploy

## Objetivo

A funcionária abre o link no celular e vê uma tela por vez (Hoje, Semana ou Mês), trocando por abas embaixo, ao alcance do polegar. No computador, vê as três de uma vez, sem abas. Deu certo quando, num celular de 360 px, ela chega a qualquer tela com um toque e sem rolagem horizontal, quando todo o site funciona só com teclado e quando o link publicado mostra a escala real e fica fora dos buscadores.

É a última peça da v1: hoje o `App` empilha `TodayCard`, `WeekView` e `CalendarView` numa coluna de 40rem, em qualquer largura.

## Comportamento atual

- O `App` renderiza o título, o período ("Escala de Ana: 14/12/2026 a 10/01/2027") e as três telas, uma embaixo da outra, em qualquer largura.
- Com a escala inválida, só a mensagem de erro do item 1.
- O deploy já existe (`deploy.yml`, ADR 0004): cada push na `main` que muda código publica no GitHub Pages com a escala do secret `ESCALA_JSON`, e falha se o secret estiver vazio ou inválido. O `index.html` já tem `noindex, nofollow`.

## Novo comportamento

Os exemplos usam a escala fictícia da Ana. "Celular" é a largura abaixo de 60rem (960 px); "computador" é 60rem ou mais.

Celular, abas:

- **Dado** a largura de 360 px **quando** abro o site **então** vejo o título, o período, a tela Hoje e, fixa embaixo, uma barra com três abas em texto: "Hoje", "Semana" e "Mês". A aba Hoje está marcada.
- **Dado** as abas **quando** toco em "Semana" **então** só a visão da semana aparece, a partir do topo da página; a aba Semana fica marcada com destaque que não é só cor (fundo e um traço acima do texto, além de `aria-selected="true"`).
- **Dado** que naveguei para a semana seguinte, ou escolhi um dia no calendário, **quando** troco de aba e volto **então** a semana e o dia escolhidos continuam: as telas não são desmontadas, só escondidas (`hidden`).
- **Dado** a última linha da tela (o detalhe do dia no Mês) **então** ela não fica escondida atrás da barra de abas, e um controle que recebe foco pelo teclado também não (`scroll-padding-bottom`).
- **Dado** 360 px **então** nenhuma das três telas tem rolagem horizontal (`scrollWidth` do documento igual à largura da janela).

Computador, tudo na mesma tela:

- **Dado** a largura de 1280 px **quando** abro o site **então** não há abas; vejo duas colunas: à esquerda o cartão Hoje e a semana, à direita o calendário com o detalhe do dia.
- **Dado** que estou no celular na aba Mês **quando** a janela passa a ter 60rem ou mais (girar o tablet, redimensionar) **então** as três telas aparecem e as abas somem; ao voltar para menos de 60rem, a aba escolhida continua marcada.

Teclado e leitor de tela:

- **Dado** as abas **então** seguem o padrão de abas da WAI-ARIA: `role="tablist"` com nome "Telas", cada aba com `role="tab"`, `aria-controls` e `aria-selected`; cada tela com `role="tabpanel"` e `aria-labelledby` apontando para a aba.
- **Dado** o foco numa aba **quando** aperto → ou ← **então** o foco e a seleção vão para a aba seguinte ou anterior, dando a volta nas pontas; Home e End vão para a primeira e a última. Só a aba marcada entra na ordem do Tab (`tabindex` itinerante).
- **Dado** a aba marcada com foco **quando** aperto Tab **então** o foco vai para o primeiro controle da tela aberta (ex.: "Semana anterior"); a tela Hoje, que não tem controles, recebe o foco ela mesma (`tabindex="0"`), como recomenda o padrão.
- **Dado** o computador **então** não há `tablist` nem `tabpanel`: as telas são seções comuns, como hoje, e a ordem do Tab é Hoje → Semana → Mês.
- **Dado** qualquer controle (abas, setas da semana, dias do calendário) **quando** recebe foco pelo teclado **então** mostra o contorno de foco com contraste de pelo menos 3:1 contra o fundo em volta.
- **Dado** o site inteiro **então** dá para usar só com teclado: trocar de aba, navegar entre semanas, escolher um dia e ler o detalhe, sem armadilha de foco.

Contraste AA:

- **Dado** todo texto do site **então** tem contraste de pelo menos 4,5:1 (texto normal) ou 3:1 (texto grande), e todo indicador de estado sem texto (aba marcada, hoje, dia selecionado, contorno de foco) tem pelo menos 3:1. As cores novas da barra de abas entram na tabela de `docs/marca.md`.

Erro:

- **Dado** a escala inválida **então** continua só a mensagem de erro, sem abas e sem colunas.

Deploy:

- **Dado** o merge deste item na `main` **então** o workflow `Deploy` publica em https://pablosscosta.github.io/painel-de-escala/ e o HTML publicado tem `<meta name="robots" content="noindex, nofollow">`.
- **Dado** o site publicado **então** mostra o primeiro nome da escala real, não "Ana", e o período da escala real; o favicon e a fonte carregam com o caminho base `/painel-de-escala/`.

## O que não pode mudar

- Conteúdo e comportamento de `TodayCard`, `WeekView` e `CalendarView` (textos, seleção, setas, detalhe, relógio de 30 s). Só muda onde e quando aparecem.
- A regra do `noindex`, o workflow de deploy (falha sem secret ou com escala inválida) e a privacidade da ADR 0004.
- Nenhuma dependência nova, nem de desenvolvimento.

## Contrato

Sem API. Peças novas ou alteradas:

- `src/hooks/useMediaQuery.ts`: `useMediaQuery(query): boolean`, com `window.matchMedia` e `useSyncExternalStore`, para o `App` decidir entre abas e colunas. A largura de corte fica numa constante só (`DESKTOP_QUERY = '(min-width: 60rem)'`).
- `src/components/TabBar.tsx`: a barra de abas (tablist, setas, Home/End, tabindex itinerante). Recebe as abas, a aba marcada e `onSelect`.
- `App`: guarda a aba marcada em `useState` (começa em Hoje). No celular, renderiza a `TabBar` e envolve cada tela num `tabpanel` (as não marcadas com `hidden`); no computador, as três telas no grid de duas colunas.
- `src/index.css`: barra fixa embaixo com `padding-bottom` correspondente no `.app`; classes `app--tabs` e `app--columns`, postas pelo `App` a partir do `useMediaQuery` (o corte fica só em `DESKTOP_QUERY`), com `.app` mais largo (72rem) e grid de duas colunas no computador; regra de `:focus-visible` comum a todos os controles.
- `src/test/setup.ts`: `matchMedia` falso (o jsdom não tem), controlável pelos testes.
- `docs/marca.md`: cores da barra de abas na tabela de contraste.
- `.github/workflows/deploy.yml`: sem mudança prevista.

## Critérios de aceite

- [x] Abaixo de 60rem: abas Hoje, Semana e Mês fixas embaixo, Hoje marcada ao abrir, uma tela por vez, estado de cada tela preservado ao trocar de aba.
- [x] A partir de 60rem: sem abas, duas colunas (Hoje + Semana | Mês), ordem do Tab Hoje → Semana → Mês.
- [x] Aba marcada com destaque além da cor e `aria-selected`; padrão de abas WAI-ARIA com setas, Home/End e tabindex itinerante.
- [x] Contorno de foco visível em todos os controles; o site inteiro usável só com teclado.
- [x] Sem rolagem horizontal em 360 px nas três telas; o conteúdo não fica escondido atrás da barra.
- [x] Contraste AA conferido em todos os textos e indicadores (tabela em `docs/marca.md`), conferido no navegador durante a verificação (contraste de todo texto visível pelos estilos computados), sem dependência nova.
- [x] Testes: `useMediaQuery` (valor inicial e mudança); `TabBar` (clique, setas com volta nas pontas, Home/End, tabindex); `App` no celular (abas, troca, `hidden`, estado preservado) e no computador (sem tablist, três seções), e com escala inválida (sem abas).
- [x] Não muda: textos e comportamento das três telas, validação, mensagem de erro, `noindex` e workflow de deploy.
- [ ] Depois do merge: deploy verde, HTML publicado com `noindex` e site mostrando a escala real (conferido sem colar o nome nem a escala em lugar público).
- [x] lint, `format:check`, `test:coverage` e build passam.

## Fora do escopo

- Aba escolhida na URL (`#semana`) ou salva no navegador: a v1 abre sempre no Hoje, que é o que importa ao abrir o link.
- Setas do teclado para andar pela grade do calendário (`role="grid"`): ver pergunta 3.
- Ícones nas abas: texto basta e evita desenhar três ícones agora.
- Lista dos próximos dias no cartão Hoje (citada no protótipo em `docs/marca.md`): é conteúdo novo, não layout.
- Modo escuro, PWA/offline e `robots.txt` (num site de projeto do GitHub Pages ele ficaria fora da raiz do domínio e seria ignorado).
- Teste automático de acessibilidade no CI (axe com jsdom): o jsdom não calcula contraste nem layout, então o ganho não paga a dependência.

## Decisões

Aprovadas pelo Pablo em 14/12/2026:

1. **Corte em 60rem (960 px).** Tablet em pé (768 px) fica com abas; tablet deitado e computador, com tudo na mesma tela. Alternativa: 48rem (768 px), mas as duas colunas ficariam apertadas para o calendário.
2. **Duas colunas no computador (Hoje + Semana | Mês).** Alternativa: três colunas, uma por tela, que só cabe bem acima de ~1200 px e espreme o calendário.
3. **Calendário continua com Tab + Enter.** São 28 paradas de Tab; no celular ele fica sozinho na aba Mês e no computador é a última coluna, então não atrapalha chegar ao resto. A alternativa, `role="grid"` com setas, é mais código e mais testes para um ganho pequeno na v1.
4. **Abas por JS (`matchMedia`), não só por CSS.** Com CSS puro, o computador teria `tablist` e `tabpanel` escondidos na árvore de acessibilidade, o que confunde o leitor de tela. Com JS, cada largura tem a semântica certa; o custo é um hook pequeno e o `matchMedia` falso nos testes.

Na auditoria:

5. A barra fixa não esconde o foco: `scroll-padding-bottom` no `html` quando há abas (WCAG 2.4.11).
6. Sem `env(safe-area-inset-bottom)`: sem `viewport-fit=cover` ele vale sempre 0, e o `cover` obrigaria a tratar o entalhe nas laterais em paisagem. O Safari já mantém a página acima do indicador da tela inicial.
7. Trocar de aba volta ao topo da página, em vez de manter a rolagem da aba anterior.
8. As setas com Alt, Ctrl ou Cmd ficam com o navegador (Alt+← é "voltar").
9. Fica como está: se a janela passa de 60rem com o foco numa aba, a barra some e o foco volta ao início da página. Só acontece ao girar um tablet no meio da navegação por teclado.
