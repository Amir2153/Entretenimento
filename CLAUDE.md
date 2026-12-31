# Entretenimento

App da família para registrar e escolher filmes, jogos de tabuleiro, videogame e passeios. Abre no Android e no computador e é instalado por link (PWA), sem loja. O andamento está em `STATUS.md`: leia antes de começar e atualize ao terminar.

**O PC não é necessário:** dá para editar, testar e publicar pela nuvem. A pasta do PC é uma cópia deste repositório; antes de usá-la, rodar `git pull`.

## Tecnologias

- HTML, CSS e JavaScript puros, sem framework e sem npm. Tudo vira um único `index.html`.
- `src/build.py` (Python 3 com Pillow) junta os arquivos.
- Publicação: GitHub Pages.
- Dados: ficam no aparelho (`localStorage`) e, se ligado, sincronizam pelo Firebase Realtime Database (API REST).
- Informações e capas: Wikidata, Wikipédia e, com chave do usuário, TMDB.

## Arquivos em `src/`

| Arquivo | O que faz |
|---|---|
| `core.js` | Dados, datas, versão (`VER`) e migração (`sane()`) |
| `sync.js` | Sincronização entre aparelhos |
| `top.js` | Os 100 melhores filmes do IMDb |
| `sug.js` | Temas e sugestões de filmes |
| `ui.js` | Telas e componentes |
| `pick.js` | Capas, Sugerir e Escolher |
| `jogos.js`, `jogos.json` | Página, partidas e catálogo de jogos |
| `dup.js` | Aviso de filmes e jogos repetidos e unificação |
| `busca.js` | Pesquisa de filmes em conversa e volta do Google e do IMDb |
| `apagar.js` | Três confirmações para apagar todos os dados |
| `versao.js` | Botão que busca e instala a versão nova |
| `main.js` | Configurações e início do app |
| `style.css`, `shell.html` | Visual e estrutura da página |
| `sw.js`, `manifest.json` | Uso sem internet e instalação |

## Montar e rodar

Na raiz do repositório:

```
pip install pillow
python src/build.py src/bricolage-grotesque-latin-wght-normal.woff2 .
python -m http.server 8000
```

Abra `http://localhost:8000`. Não abra o `index.html` direto: o catálogo de jogos e o modo sem internet precisam de um servidor.

O GitHub Pages publica a raiz da branch `main`: `index.html`, `sw.js`, `manifest.json`, `jogos.json` e os ícones, todos gerados pelo `build.py`. Edite sempre `src/`, nunca os arquivos da raiz. Enviar para `main` coloca a mudança no ar.

## Versão nova

1. Mude `VER` em `src/core.js` e `CACHE` em `src/sw.js` para o mesmo número.
2. Se o formato dos dados mudar, faça a migração em `sane()`. Nenhum registro pode se perder.
3. Monte, teste e entregue `atualizacao-<versão>.zip` só com os arquivos que mudaram. CSV para importar vai fora do zip.

## Regras

- O repositório é público: nunca coloque nele, nem nestes arquivos, nomes da família, endereço do banco, link secreto, chaves ou backups.
- **Mudanças e publicação:** anotar cada pedido em `mudanças.md`, sem construir, e informar a contagem. Quando o dono do app mandar subir a atualização, fazer tudo sem perguntar de novo: construir, testar, corrigir os erros, enviar ao GitHub, conferir no ar e corrigir o que falhar. Se um erro não tiver correção ou houver risco de perder dados, não publicar e avisar. No fim, listar na conversa as mudanças que subiram, tirá-las de `mudanças.md` e registrá-las no `STATUS.md`.
- Uma conversa por tarefa.
- Textos em português do Brasil. Tudo por botões, com pouca digitação.
- Layout próprio para celular e para computador.
- Diga o que foi testado e o que não foi.
