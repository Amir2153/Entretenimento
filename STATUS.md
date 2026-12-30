# Andamento do app Entretenimento

Atualizado em 30/12/2026. Versão atual: **1.5**, publicada no GitHub em 30/12/2026. Próxima: **1.6**, só anotando.

## Pronto

**1.0 e 1.1**
- Registro de atividades, fila de filmes, "Já assistidos", rodízio de jogos, videogame com limites, painéis e backup.
- Sugestões a partir dos filmes já vistos, layout para celular e computador, capas e os 100 melhores do IMDb.

**1.2**
- Mesmos registros em vários aparelhos, por um link secreto.
- Nome "Entretenimento"; família já marcada em cada registro, com opção de editar.
- Botão "+" com Sugerir (3 opções por vez) e Escolher (lista com pesquisa).
- Duração digitável, capas automáticas, trailer no YouTube e sugestões no Início.

**1.3**
- Nenhum filme entra sem capa.
- "Trocar jogo" no próprio Início, só entre os jogos da família.
- Pesquisa de jogos no Google, catálogo com 27 mil jogos, edição do cadastro e escolha da versão.
- Página do jogo com histórico, pódio e pontuação.
- Painéis com a lista dos registros, que podem ser editados.
- Sugestões separadas em "Dos seus filmes" e "Outros filmes".

**1.4**
- Painéis: tocar em uma barra do gráfico ou nos totais abre os registros daquele período.
- Sincronia: código do grupo na tela, botão "Sincronizar agora", reconexão quando a internet cai sem aviso e limite de tempo no envio.
- Testado com dois aparelhos simulados e banco falso local. `python` não está neste computador: a montagem usou uma cópia em Node do `build.py`, conferida contra a 1.3.

**1.5**
- Aviso no topo de Início, Filmes e Jogos quando há nome ou imagem repetida, com as opções Unificar, Manter e Excluir. Também em Configurações.
- Unificar soma o histórico, completa os dados que faltam e vale nos outros aparelhos. O registro guarda `ids` (unificados nele) e `nd` (mantidos de propósito); `sane()` religa partidas que cheguem com o id antigo.
- Imagem repetida é o mesmo arquivo de capa. Duas imagens diferentes do mesmo cartaz não são reconhecidas.
- Painéis: período por Dia, Semana, Mês, Ano, Tudo e Personalizado.
- Testado no Chromium, em tela de celular e de computador, com dois aparelhos simulados e banco falso local.

## Falta

**Pedidos para a 1.6**
Ficam em `mudanças.md`.

**Testar**
- App instalado em um Android real.
- Sincronização com um banco Firebase real.
- Busca de capas e informações ao vivo e pesquisa pelo TMDB com chave.

**Confirmar com o dono do app**
- Os aparelhos da família mostram o mesmo código do grupo?
- "Carson" é Carcassonne ou Carson City? Está como Carcassonne.
- Qual jogo é "Mandalorian"? Que filme é "Encore"?
- Os três Deadpool, Logan e Vingadores: Doutor Destino entram nos já assistidos?
- Quais outros jogos faltam na lista?

## Decidido

- Código, histórico e versões ficam em https://github.com/Amir2153/Entretenimento
- App instalado por link no Android, sem loja.
- Os registros podem ficar em um banco online gratuito, aberto por link secreto. Isso substituiu "dados só no celular".
- Filme assistido vai para "Já assistidos" e só volta à fila por botão.
- A meta semanal conta só filmes em casa; cinema não conta.
- Terça é dia de jogo: um por terça, o que está há mais tempo sem jogar.
- O Senhor dos Anéis conta como versão estendida: 228, 235 e 263 minutos.
- Videogame tem tempo por pessoa e total, com limite semanal e aviso.
- Backup por botão, com lembrete a cada 2 semanas.
- BoardGameGeek descartado: exige cadastro aprovado e não libera as imagens para uso externo.
