# Roadmap

## v1: validação da visualização (uma funcionária, dados fixos)

- [x] **1. Dados da escala em JSON validado**
  - Turnos por código, feriados e um registro por dia de 14/12/2026 a 10/01/2027.
  - Escala real fora do git; exemplo fictício no repositório, usado nos testes.
  - Validação: todo dia do período uma vez, todo código existe, intervalo dentro do turno, turno dentro do horário da loja.
  - Dado inválido mostra mensagem clara, nunca tela quebrada.
  - Testes conferem os totais semanais do exemplo.
- [x] **2. Destaque "agora / próximo turno"** (tela Hoje)
  - Em turno: "Trabalhando agora · até 20:00", com barra de progresso e intervalo marcado.
  - No intervalo (12:00–13:00): "Em intervalo · volta às 13:00".
  - Depois do turno, em folga ou feriado: próximo turno com data relativa ("Amanhã", "Quinta, 17/12").
  - Antes de 14/12 mostra o primeiro turno; depois de 10/01 às 20:00, "Escala encerrada".
  - Sempre no horário de Brasília, independente do fuso do aparelho.
- [x] **3. Visão da semana**
  - 7 dias (seg a dom) com rótulo em texto: trabalho com horário, folga ou feriado.
  - Hoje destacado; setas para navegar entre as 4 semanas.
  - Total de horas trabalhadas da semana.
- [x] **4. Visão do período (calendário)**
  - Grade de 14/12 a 10/01, atravessando dezembro e janeiro.
  - Cada dia indica trabalho, folga ou feriado com texto, não só cor.
  - Tocar num dia mostra o detalhe: horário, intervalo, horas e feriado.
- [x] **5. Layout responsivo e acessível + deploy**
  - Celular: abas Hoje, Semana e Mês. Computador: tudo na mesma tela, sem abas.
  - Sem rolagem horizontal em 360 px; contraste AA; navegação por teclado.
  - Publicado no GitHub Pages com `noindex`, usando a escala real do secret `ESCALA_JSON`.

## v2: outros funcionários

- [x] **6. Colegas do turno** (tela Hoje, spec 0005)
  - Abaixo do cartão Hoje, lista expansível com primeiro nome e horário de quem trabalha no dia do turno destacado (em andamento ou próximo).
  - Escalas das colegas num JSON próprio, fora do git, com exemplo fictício e secret no deploy.
  - Validação das colegas no site e no `npm run validate:escala`.
- [x] **7. Colegas de folga** (tela Hoje)
  - Abaixo de "Quem trabalha com você", a linha expansível "Quem está de folga {hoje | amanhã | na quarta, 16/12} · N pessoas", no mesmo dia da linha de cima.
  - Lista só os primeiros nomes, em ordem alfabética, das colegas do `colegas.json` sem turno no dia; a funcionária não entra.
  - Ninguém de folga: "Ninguém de folga hoje.", sem seta. Arquivo inválido: só a mensagem que já existe. Escala encerrada: nada.
  - Sem arquivo, secret ou validação novos.
- [x] **8. Colegas na Semana e no Mês** (spec 0006)
  - Mês: o detalhe do dia mostra as mesmas duas linhas da Hoje, para qualquer dia do período.
  - Semana (celular): cada dia vira expansível com a mesma seta, um aberto por vez; fechado, igual a antes.
  - Na folga dela: "Quem trabalha" e "Quem também está de folga"; ela não entra na lista.
  - Computador: só o detalhe do Mês mostra as colegas. Arquivo inválido: mensagem da Hoje no Mês, Semana sem seta.
  - Sem modal; sem arquivo, secret ou validação novos.

## Fora da v1

Leitura da planilha, outros funcionários, login, visão e gestão do gestor, edição da escala, trocas de turno, notificações, PWA/offline, backend e crédito de horas por feriado.
