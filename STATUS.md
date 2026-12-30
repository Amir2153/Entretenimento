# Andamento do app Entretenimento

Atualizado em 30/12/2026. Versão atual: **1.3**, publicada no GitHub em 28/12/2026. Próxima: **1.4**, só anotando (1 de 10).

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

## Falta

**Pedidos para a 1.4 (1 de 10, não construir ainda)**
1. Painel com filtro de período: Dia, Semana, Mês, Ano, Tudo e Personalizado (data inicial e final).

**Testar**
- App instalado em um Android real.
- Sincronização com um banco Firebase real.
- Busca de capas e informações ao vivo e pesquisa pelo TMDB com chave.

**Confirmar com o dono do app**
- A 1.3 já está instalada nos aparelhos? O banco Firebase já foi criado?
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
