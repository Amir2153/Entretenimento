# Mudanças para a próxima versão do Entretenimento

Lista dos pedidos ainda não feitos. Só construir quando o dono do app mandar subir a atualização.

Este repositório é público: escrever os pedidos sem nomes, valores ou outros dados reais.

**Próxima versão: 1.7. Total pendente: 1**

## Pendentes

1. **Séries e desenhos animados** (pedido em 31/12/2026). Pedido:
   - Registrar séries e desenhos animados no app, contando como tempo de tela.
   - Pesquisar na internet como série, e não como filme.
   - Exemplos que a pesquisa precisa encontrar: Pocoyo, Chaves, X-Men (1992), X-Men '97, Breaking Bad e Game of Thrones, entre outros.

   Proposta de construção, a confirmar com o dono do app:
   - Registrar por episódios: escolher quantos foram vistos, e o app soma o tempo (episódios × duração de cada um).
   - Séries não contam na meta semanal de filmes.

   Observação técnica: a pesquisa atual só aceita tipos de filme (`searchFilms` em `core.js`, `busca.js`). O Wikidata nem sempre traz a duração do episódio (Chaves não tem): prever o TMDB com chave e a duração digitada.
