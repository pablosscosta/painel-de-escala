# 0004. Hospedagem no GitHub Pages e privacidade dos dados

- **Status:** aceita
- **Data:** 2026-12-14

## Contexto

- A v1 só mostra a escala de uma funcionária de forma mais clara: sem login, sem gestão, sem backend.
- Os dados são a escala real de uma pessoa e vêm da planilha da empresa dela; não devem ficar no repositório.
- O repositório pode ser público. Hospedagem sem custo além das assinaturas atuais.

## Decisão

- Repositório público, com dados fictícios (`src/data/escala.exemplo.json`).
- Deploy no GitHub Pages pelo GitHub Actions (`deploy.yml`) a cada push na `main` que muda código.
- A escala real fica no secret `ESCALA_JSON`; o deploy escreve `src/data/escala.json` (ignorado pelo git) antes do build e falha se o secret estiver vazio, em vez de publicar o exemplo.
- O site mostra só o primeiro nome, sem citar a rede ou a filial, e tem `noindex` na meta tag.

## Alternativas

- **Cloudflare Pages + Cloudflare Access:** bloquearia quem não fez login, mas a v1 não precisa de controle de acesso e adicionaria outra plataforma.
- **Criptografar a escala com senha no navegador:** protegeria o link, mas é código de segurança a manter para um risco baixo; fica como evolução se for necessário.
- **Dados reais no repositório:** expostos para qualquer um no GitHub.

## Consequências

- Quem tiver o link vê a escala: ela vai no JavaScript publicado. O link não deve ser divulgado.
- O `noindex` só existe na meta tag: o GitHub Pages não permite cabeçalhos HTTP próprios.
- Atualizar a escala é trocar o secret (`gh secret set ESCALA_JSON < src/data/escala.json`) e rodar o deploy de novo.
- A visão futura (gestor, login por funcionário) vai exigir backend com autenticação e uma nova ADR de hospedagem.
