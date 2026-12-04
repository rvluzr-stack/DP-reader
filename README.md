==========================================================================================
  DRAPRO SCENE PLAYER 3.4.0  -  MANUAL (LEIA-ME)
==========================================================================================

Este manual explica COMO ABRIR o player e, principalmente, O QUE VOCÊ PODE MUDAR e COMO MUDAR,
passo a passo, sem precisar saber programar. Cada arquivo do player também tem comentários
em português dentro dele (as linhas que começam com //, /* ou <!--), explicando o que cada
parte faz. Esses comentários não aparecem na tela e não atrapalham nada.

ÍNDICE
  1. Instalar e abrir
  2. Como editar sem estragar nada (leia isto antes de mexer!)
  3. Mapa dos arquivos
  4. COLA RÁPIDA: as mudanças mais comuns
  5. Receitas detalhadas
       A. Velocidades e tempos
       B. Tela: tamanho, fonte, cores da página
       C. Janela de texto, placa do nome e botões
       D. Suas imagens da interface (pasta uiimage)
       E. Imagem do loading (GIF)
       F. Efeitos automáticos (balançar fundo, pular, vibrar)
       G. Histórias (mainStory) e a lista de arquivos
       H. Textos e valores iniciais do painel
       I. Traduzir o player
       J. Avançado: comando novo, efeito novo, etiqueta nova, arquivo novo
       K. Galeria de cartas (aba Cards)
       L. Cenas que existem de cada carta (scenes-list.js)
  6. Como é um arquivo de cena (e quais comandos o player entende)
  7. Solução de problemas
  8. O que NÃO mexer
  9. Glossário
 10. Versões e créditos


==========================================================================================
 1. INSTALAR E ABRIR
==========================================================================================

1) Extraia o ZIP DENTRO da pasta onde já está a pasta do jogo, ficando assim:

      Organização\
        cdn00.drapro-nutaku.dmmgames.com\    <- a pasta do jogo (já existia)
        ScenePlayer.html                      <- ABRA ESTE ARQUIVO
        LEIA-ME.txt                           <- este manual
        player\                               <- o código do player (css e js)

   IMPORTANTE: o ScenePlayer.html precisa ficar AO LADO da pasta "cdn00...". Se ele ficar
   em outro lugar, a página abre mas nenhuma imagem do jogo é encontrada.

2) Clique duas vezes em ScenePlayer.html (ou arraste-o para o Chrome). Pronto.

3) Use: digite o ID da carta (ex.: 1300100) e aperte "Scene 1", "Scene 2" ou "Scene 3" para as
   cenas H; ou escolha uma história na caixa "Stories" e aperte "Play".

Atalhos úteis: clique na tela ou aperte ESPAÇO / ENTER para avançar o texto.

Foi testado no Chrome (PC) e no Safari (iPhone); os outros navegadores recentes devem funcionar também.
Não precisa de internet nem de instalar nada.


==========================================================================================
 2. COMO EDITAR SEM ESTRAGAR NADA
==========================================================================================

COM QUE PROGRAMA EDITAR
  Use o Bloco de Notas (funciona) ou, melhor, o VS Code (gratuito: code.visualstudio.com),
  que colore o código e deixa os comentários em verde, facilitando a leitura.
  NÃO use o Word: ele estraga as aspas e salva em formato errado.

ANTES DE MEXER
  Copie a pasta "player" e o ScenePlayer.html para um lugar seguro (um "backup"). Se algo
  der errado, é só voltar a cópia.

DEPOIS DE EDITAR
  1. Salve o arquivo (Ctrl+S). Se o programa perguntar a codificação, escolha UTF-8.
  2. No Chrome, aperte Ctrl+F5 (recarrega ignorando a memória do navegador). Se só apertar F5,
     o Chrome pode continuar usando a versão antiga do arquivo.

SE ALGO PARAR DE FUNCIONAR
  1. No Chrome aperte F12 e clique na aba "Console".
  2. Mensagens em VERMELHO dizem o arquivo e a linha do problema (ex.: "settings.js:12").
  3. Quase sempre é uma vírgula, aspas ou chave { } apagada sem querer. Desfaça (Ctrl+Z) e tente
     de novo, mudando só o número ou o texto.

REGRAS DE OURO DO CÓDIGO (valem para todos os arquivos .js e .css)
  - Mude só o VALOR (o número ou o texto entre aspas). Não apague os sinais em volta:
        TEXT_SPEED: 5,        <- troque só o 5. Mantenha o ":" e a vírgula no fim.
        LOADING_IMAGE = "./player/loading.gif";   <- troque só o texto entre as aspas.
  - Tempos estão em MILISSEGUNDOS: 1000 = 1 segundo; 500 = meio segundo.
  - No CSS, tamanhos em "px" são pixels do jogo (a tela é 417x320 no formato horizontal e
    320x416 no vertical; depois o player aumenta tudo junto para caber na janela).
  - Linhas que começam com // (no .js) ou ficam entre /* e */ (no .js e .css) ou entre <!-- e -->
    (no .html) são COMENTÁRIOS: não fazem nada. Para desligar uma linha de código, coloque // na
    frente dela; para ligar um exemplo comentado, tire o //.
  - Não use "import" nem "export" nos arquivos .js (o Chrome bloqueia isso em arquivos abertos
    direto do disco).


==========================================================================================
 3. MAPA DOS ARQUIVOS
==========================================================================================

ScenePlayer.html .......... A ESTRUTURA da página: tela do jogo, painel de controles, botões.
                            Também contém os TEXTOS dos botões e os valores iniciais dos campos.

player\css\   (O VISUAL)
  cards.css ............... O visual das abas Player / Cards e de toda a galeria de cartas.
  base.css ................ A página em volta: fundo escuro, painel lateral, botões, campos.
                            As CORES da página estão no começo (bloco ":root").
  screen.css .............. A TELA DO JOGO: tamanhos e posições (do jogo original), fonte e
                            tamanho do texto, cores de [color:...], loading, janela "Sound
                            Confirmation", efeitos de pulo e zoom.
  skin-drawn.css .......... A janela de texto, a placa do nome e os botões DESENHADOS pela página
                            (usado quando você não tem as imagens). As cores estão no ":root".
  skin-images.css ......... Liga as SUAS imagens da pasta uiimage no lugar do desenho.

player\js\    (O COMPORTAMENTO)
  settings.js ............. *** CONFIGURAÇÕES: velocidades, tempos, pastas, GIF do loading, imagens das cartas. ***
  cards-data.js ........... *** O QUE VOCÊ ESCREVE de cada carta: frase, voz, descrição, detalhes. ***
  cards-list.js ........... A lista de cartas (ID e nome), se você quiser fixá-la em um arquivo.
  scenes-list.js .......... A lista das cenas que existem (gerada por um comando; veja 5L).
  cards.js ................ A galeria de cartas (aba Cards): grade, filtros, carta aberta, voz, cenas.
  effects-rules.js ........ *** QUANDO os efeitos automáticos acontecem (maiúsculas, humor, palavras). ***
  stories-list.js ......... A lista de nomes dos arquivos da pasta mainStory.
  state.js ................ Variáveis globais (as "anotações" do player).
  skin.js ................. Acha as suas imagens da interface e o GIF do loading.
  layout.js ............... Formato vertical/horizontal e tamanho da tela (zoom).
  cardlist.js ............. CardID.xml (lista de cartas).
  loader.js ............... Lê os arquivos de cena (pnovel.config_*.js) e de história.
  stories.js .............. O painel "Stories" (categorias, filtro, Prev/Next).
  runner.js ............... Executa a cena comando por comando; cancelar (Stop); esperas.
  buttons.js .............. Botões da tela: AUTO, som, pular, esconder janela.
  overlays.js ............. Tela de loading, faixa TAP, janela "Sound Confirmation".
  preload.js .............. Carrega todas as imagens da cena antes de começar.
  commands.js ............. O que cada comando de cena faz (ShowChara, setText, showBG...).
  stage.js ................ Limpar o palco, fades, telas branca/preta, balançar o fundo.
  characters.js ........... Personagens: posição, fade, deslizar, escurecer, pular, vibrar, zoom.
  effects.js .............. O motor dos efeitos automáticos (você edita as REGRAS no effects-rules.js).
  text.js ................. A janela de texto: digitar, [pg], etiquetas, clique/auto.
  voices.js ............... As vozes (.aac / .ogg).
  movie.js ................ As animações H (showMV).
  main.js ................. O início: liga tudo quando a página abre.

Os arquivos .js são lidos na ordem indicada no FIM do ScenePlayer.html.


==========================================================================================
 4. COLA RÁPIDA: AS 20 MUDANÇAS MAIS COMUNS
==========================================================================================

 O que você quer                                   Onde mexer / o que trocar
 ------------------------------------------------  ---------------------------------------------
  1. Texto aparecer mais rápido / mais devagar      ScenePlayer.html: value="5" do campo "Text
                                                    speed" (menor = mais rápido; 0 = instantâneo)
  2. Modo Auto esperar mais tempo entre os textos   settings.js: AUTO_TEXT_WAIT (ex.: 3500)
  3. Animações H mais rápidas / lentas              settings.js: FRAME_INTERVALS (menor = mais rápido)
  4. Personagens escurecidos mais / menos           settings.js: DARK_LEVEL (1 = não escurece;
                                                    0.5 = bem escuro)
  5. Personagem aparecer mais devagar               settings.js: CHARA_FADE
  6. Trocar a fonte do texto do jogo                screen.css: font-family do "#screen"
  7. Aumentar a letra do texto                      screen.css: font-size do ".pnovel-message" (12px)
  8. Mudar a cor do nome do personagem              screen.css: color do ".pnovel-speaker"
                                                    (e skin-drawn.css se estiver sem suas imagens)
  9. Criar uma cor nova para [color:...]            screen.css: copie ".text_color_red" e troque
                                                    o nome e o código da cor
 10. Cores da janela desenhada (bronze, vinho...)   skin-drawn.css: variáveis do ":root"
 11. Cores da página (fundo escuro, painel)         base.css: variáveis do ":root"
 12. Painel lateral mais largo                      base.css: 350px em ".app" (grid-template-columns)
 13. Colocar o seu GIF no loading                   Salve em player\loading.gif (veja 5E)
 14. Tamanho do GIF do loading                      screen.css: 48px de "--loading-gif-height"
 15. Fundo balançar mais forte                      stage.js: "let a = 15;" na função shakeBG
 16. Mudar quando os efeitos automáticos ocorrem    effects-rules.js (veja 5F)
 17. Pop-up de som em TODA cena (como o jogo)       overlays.js: em answerSound(), troque
                                                    "soundAnswered = true" por "= false"
 18. Mostrar a faixa TAP também entre histórias     runner.js: skipTap: !!(extra && extra.skipTap)
     (no "próximo automático")                      -> troque por skipTap: false
 19. Traduzir botões e textos                       ScenePlayer.html (veja 5I)
 20. Usar as suas imagens da janela e dos botões    Coloque os PNG na pasta uiimage (veja 5D)
 21. Escrever a frase/descrição de uma carta        cards-data.js (veja 5K; use o botão "Copy data
                                                    template" na aba Cards)
 22. A pasta das imagens das cartas está em         settings.js: CARD_IMAGES_BASE (veja 5K)
     outro lugar
 23. Versão da imagem que abre primeiro (0 a 4)     settings.js: CARD_DEFAULT_STAGE
 24. Não tocar a voz sozinha ao abrir a carta       settings.js: CARD_AUTOPLAY_VOICE = false
 25. Mostrar só as cenas que existem na carta       Gere o scenes-list.js (veja 5L)


==========================================================================================
 5. RECEITAS DETALHADAS
==========================================================================================

------------------------------------------------------------------------------------------
 A. VELOCIDADES E TEMPOS    (arquivo: player\js\settings.js)
------------------------------------------------------------------------------------------
Todos ficam no bloco "var GAME = { ... }". Cada um tem um comentário explicando. Resumo:

  TEXT_SPEED ........... ms para cada letra do texto. Jogo: 5. (O campo "Text speed" da página,
                         cujo valor inicial está no ScenePlayer.html, vale por cima deste.)
  AUTO_TEXT_WAIT ....... Modo Auto: espera depois de cada texto. 2000 = 2 segundos.
  VOICE_OFF_AUTO_DELAY . Modo Auto sem vozes: espera em cada fala (4000).
  AFTER_VOICE_DELAY .... Modo Auto com vozes: espera depois que a voz termina (500).
  LL_WAIT .............. Pausa da etiqueta [ll] dentro dos textos (300).
  CHARA_FADE ........... Duração do "aparecer aos poucos" do personagem (500).
  CHARA_SLIDE .......... Duração do deslizar (entrar/sair/mover personagem) (500).
  CHARA_MARGIN ......... Margem lateral dos personagens (112). Mexa só se souber o que faz.
  DARK_LEVEL ........... Brilho de quem NÃO fala: 1 = normal, 0.75 = 25% mais escuro, 0.5 = bem escuro.
  FLASH_DEFAULT ........ Duração padrão da tela branca/preta (500).
  FRAME_INTERVALS ...... Tempo de cada quadro das animações H (MENOR = MAIS RÁPIDO).

  Exemplo: deixar as animações "fast" do modo 24fps mais rápidas:
      "24fps": { slow: 60, normal: 41, fast: 20 },     ->     "24fps": { slow: 60, normal: 41, fast: 14 },

------------------------------------------------------------------------------------------
 B. TELA: TAMANHO, FONTE, COR DA PÁGINA
------------------------------------------------------------------------------------------
- TAMANHO DA TELA NA JANELA: o usuário escolhe "Screen size" (Fit window, 1x, 2x, 3x) no painel.
  Para mudar o tamanho mínimo/máximo do zoom ou a folga embaixo: layout.js, função fitScreen():
  o número 70 (espaço reservado embaixo, em px), 0.5 (menor zoom) e 4 (maior zoom).
- FONTE DO TEXTO DO JOGO: screen.css, regra "#screen", propriedade font-family. O Chrome usa a
  primeira fonte da lista que estiver instalada no computador.
- TAMANHO DA LETRA DO TEXTO: screen.css, regra ".pnovel-message": "font-size: 12px" (formato
  vertical e horizontal usam o mesmo) e "line-height: 18px" (altura da linha).
- CORES DA PÁGINA (fora da tela do jogo): base.css, bloco ":root":
      --bg (fundo)  --panel (caixas)  --panel2 (campos/botões)  --line (bordas)
      --text (texto)  --muted (texto apagado)  --accent (azul de destaque)
- LARGURA DO PAINEL LATERAL: base.css, regra ".app": o "350px" de grid-template-columns.
- QUANDO O PAINEL VAI PARA BAIXO DA TELA (celular): base.css, "@media (max-width: 980px)".

------------------------------------------------------------------------------------------
 C. JANELA DE TEXTO, PLACA DO NOME E BOTÕES
------------------------------------------------------------------------------------------
POSIÇÕES E TAMANHOS (screen.css)
  .pnovel-message ........ a janela de texto (vertical). ".pos-side" é a versão horizontal.
  .pnovel-speaker ........ a placa do nome.
  .pnovel-auto-btn / .pnovel-sound-btn / .pnovel-skip-btn / .pnovel-hide-btn ... os botões.
  Cada regra tem comentário. Os números (top, left, bottom, width...) são os do jogo original:
  mexa só se for ajustar para as SUAS imagens (veja 5D) e mude os valores sempre em conjunto.

VISUAL DESENHADO PELA PÁGINA (skin-drawn.css)  - usado quando você não tem as imagens
  Cores: bloco ":root" no começo (--teal, --gold, --plum1, --plum2, --bronze1...).
  Cada peça (moldura, painel escuro, placa do nome, AUTO, som, pular, aba, setinha) tem a sua
  regra comentada. Exemplos:
    - mudar o texto do botão AUTO: regra ".pnovel-auto-btn::after", troque content: "AUTO";
    - mudar o vinho da placa do nome: --plum1 e --plum2 no ":root".

COMPORTAMENTO DOS BOTÕES (buttons.js): o que cada um faz está comentado em cada função.

------------------------------------------------------------------------------------------
 D. SUAS IMAGENS DA INTERFACE (pasta uiimage)
------------------------------------------------------------------------------------------
O player procura estas imagens na pasta:
      cdn00.drapro-nutaku.dmmgames.com\static\adv\data\pnovel\uiimage\
Cada uma é encontrada SOZINHA, pelo nome exato. O que existir é usado; o que faltar é desenhado
pela página. Você pode entregar aos poucos, e as duas orientações são independentes.

  Arquivo                       Tamanho (px do jogo)   O que é
  ----------------------------  ---------------------  ------------------------------------------
  adv_yoko_down.png             417 x 95               Janela horizontal (cenas H) - PRINCIPAL
  adv_tate.png                  320 x 118              Janela vertical (histórias) - PRINCIPAL
  adv_yoko_down_tab.png         417 x 25               Aba de esconder a janela (horizontal)
  btn_next.png                  15 x 15                Setinha de "próximo"
  btn_adv_play_off.png          40 x 35                AUTO desligado (horizontal)
  btn_adv_voice_off.png         30 x 30                Som desligado (horizontal)
  btn_adv_tate_play_off.png     30 x 30                AUTO desligado (vertical)
  btn_adv_tate_voice_off.png    30 x 30                Som desligado (vertical)
  btn_yes.png / btn_no.png      94 x 41                Botões da janela "Sound Confirmation"
  ougi_table.png                310 x 30               Faixa do título da janela "Sound Confirmation"
  adv_yoko_up.png (opcional)    417 x 95               Janela horizontal NO TOPO (só se uma cena usar)
  adv_yoko_up_tab.png (opc.)    417 x 25               Aba da janela no topo

  - Formato PNG com transparência. Pode desenhar em 3x (ex.: janela horizontal 1251 x 285): basta
    manter a PROPORÇÃO e o desenho nas mesmas posições.
  - A janela traz desenhados a placa do nome e os botões de som, AUTO e pular no estado "ligado".
    Os arquivos "..._off" são só as versões "desligado", colocadas por cima.
  - As posições de cada elemento dentro da janela estão no pacote de GABARITOS (uiimage_gabaritos).
  - Os 3 arquivos da janela de som (yes, no, ougi_table) só valem juntos.
  - Depois de colocar uma imagem nova, recarregue a página com Ctrl+F5.
  - Para ligar uma imagem NOVA (que não está nesta lista): coloque o nome em UI_IMAGES (settings.js)
    e escreva a regra dela no skin-images.css, copiando uma existente.

------------------------------------------------------------------------------------------
 E. IMAGEM DO LOADING (GIF)
------------------------------------------------------------------------------------------
  1. Salve o seu GIF (ou PNG, WebP) como   player\loading.gif   (crie esse arquivo na pasta player).
  2. Recarregue (Ctrl+F5). Na próxima cena, ele aparece ao lado de "Loading.....".
  - Outro nome ou pasta: settings.js, LOADING_IMAGE.
  - Tamanho: screen.css, regra "#pnovel-loading-gif", troque o 48px de "--loading-gif-height".
  - Para tirar o texto "Loading.....": ScenePlayer.html, dentro de "pnovel-loading-txt".
  - O GIF só aparece se o arquivo existir; sem o arquivo, nada muda.

------------------------------------------------------------------------------------------
 F. EFEITOS AUTOMÁTICOS (effects-rules.js)
------------------------------------------------------------------------------------------
O jogo original só fazia efeitos quando a cena mandava. Este player cria efeitos sozinho,
seguindo regras que VOCÊ escreve no arquivo  player\js\effects-rules.js.
A caixa "Auto effects" do painel liga/desliga tudo. O arquivo tem comentários detalhados.

EFEITOS:   "shakeBG" (o fundo balança)   "jump" (pulinho)   "vibe" (balança devagar)
           "vibes" (treme rápido e leve)
ALVOS (para jump/vibe/vibes):  "self" (o personagem cuja expressão mudou)  "speaker" (quem fala)
           "others" (todos menos quem fala)  "all" (todos na tela; é o padrão)

REGRA 1 - TEXTO EM MAIÚSCULAS (gritando)
  Em "caps": minLetters (mínimo de letras), minRatio (parte em maiúscula; 0.8 = 80%) e "effects".
  Exemplo: para a pessoa também PULAR quando gritar:
        effects: [ { effect: "shakeBG" }, { effect: "jump", target: "speaker" } ]
  (Não funciona em japonês, que não tem maiúsculas.)

REGRA 2 - HUMOR DO PERSONAGEM (pela expressão)
  As expressões são arquivos de corpo diferentes. Ex.: 130010001.png (normal), 130010002.png
  (irritada). Na cena aparecem como  changeCharaBody ... type:"01" / type:"02".
  Você ensina o player em "moods":
        moods: {
            "1300100": { "02": "angry" },              <- Ancient Dragon: corpo "02" = irritada
            "1200010": { "01": "angry", "03": "hurt" } <- outro personagem (exemplo)
        },
  e diz o que cada humor faz em "moodEffects":
        moodEffects: {
            angry: [ { effect: "shakeBG" }, { effect: "vibes", target: "self" } ],
            hurt:  [ { effect: "jump", target: "self" } ]
        },
  O "ID do personagem" é o número da pasta dele (1300100). O "tipo" são os dois últimos números
  do arquivo do corpo (130010002.png -> "02"). O efeito dispara quando o humor MUDA.
  Passo a passo para descobrir o tipo de uma expressão: abra o arquivo da cena (ex.:
  pnovel.config_1300100_2_a.js), procure "type:" e o nome do arquivo ".png" ao lado.

REGRA 3 - PALAVRAS NO TEXTO (ataque, dor...)
  Em "keywords": cada item tem um "pattern" (as palavras) e os "effects".
        { pattern: /\b(attack|strike|slash)\b/i, effects: [ { effect: "jump", target: "others" } ] },
  - para acrescentar palavras, coloque  |palavra  antes do parêntese final: (attack|strike|nova)
  - não escreva a letra "g" depois da barra final (use /i, nunca /gi)
  - para japonês: /(攻撃|殴|蹴)/
  - uma vírgula entre um item e o próximo.

OUTROS AJUSTES
  cooldown: tempo mínimo (ms) entre duas execuções da MESMA regra (padrão 1200).
  A força do balanço do fundo: stage.js ("let a = 15;"). A força do tremor/pulo: characters.js
  (função moveEffectOnChar) e screen.css ("@keyframes effect-jump", o -20px).
  Observação: o fundo só balança onde há fundo visível; em cenas H com a imagem do personagem
  cobrindo a tela inteira o balanço quase não aparece.

------------------------------------------------------------------------------------------
 G. HISTÓRIAS (mainStory) E A LISTA DE ARQUIVOS
------------------------------------------------------------------------------------------
- O painel "Stories" lê a lista de player\js\stories-list.js (são 1.552 nomes, sem ".js").
- Se você ACRESCENTAR ou APAGAR arquivos na pasta mainStory, atualize a lista:
    1. Abra a pasta mainStory no Explorador, clique na barra de endereço, digite  powershell  e Enter.
    2. Rode:   (Get-ChildItem -Filter *.js).BaseName -join " "
    3. Copie o resultado e cole entre as aspas de stories-list.js, no lugar da lista antiga.
- As CATEGORIAS (Main story, Loop, Card, Area, Eventos...) são decididas pelo nome do arquivo em
  stories.js, função storyCategory(). Para criar uma categoria: acrescente em STORY_CATEGORIES e
  uma regra em storyCategory().
- "Play the next file automatically": ao acabar um arquivo, toca o próximo da MESMA categoria
  (e pula a faixa TAP). A ordem é: _op (abertura), _1, _2, ... e _ed (final).

------------------------------------------------------------------------------------------
 H. TEXTOS E VALORES INICIAIS DO PAINEL (ScenePlayer.html)
------------------------------------------------------------------------------------------
Comentários dentro do HTML explicam cada bloco. O que dá para mudar com segurança:
  - O TEXTO que aparece nos botões e rótulos (entre > e <), ex.:  >Scene 1<  ->  >Cena 1<
  - Valores iniciais: value="5" (velocidade do texto), value="Player" (nome do jogador).
  - "checked" = caixinha marcada desde o início; tire a palavra para começar desmarcada.
  - "selected" = opção que vem escolhida num menu; mude de uma <option> para outra.
  - As dicas ao passar o mouse: title="...".
  - Para um 4º botão de cena: copie a linha do botão "Scene 3" e troque loadStoryById(3, 'a')
    por loadStoryById(4, 'a').
NÃO troque os "id" nem os nomes entre onclick="...()" (são nomes de funções do código).

------------------------------------------------------------------------------------------
 I. TRADUZIR O PLAYER
------------------------------------------------------------------------------------------
Os textos em inglês estão em:
  - ScenePlayer.html: rótulos, botões, dicas (title="..."), "Loading.....", "TAP", janela de som.
  - skin-drawn.css: "AUTO", "Yes", "No" (propriedade content).
  - js: mensagens entre aspas dentro de setStatus(...) em loader.js e stories.js, e as mensagens
    de cardlist.js ("XML Loaded", "Invalid file"), overlays.js e preload.js ("Missing files...").
Use "Localizar e substituir" do VS Code (Ctrl+H) em toda a pasta para achar cada texto.
Atenção: os NOMES dos comandos de cena (ShowChara, setText...) não são para traduzir.

------------------------------------------------------------------------------------------
 J. AVANÇADO
------------------------------------------------------------------------------------------
COMANDO DE CENA NOVO
  commands.js, função execCmd(): copie um "case" parecido, mude o nome entre aspas (o nome do
  comando como aparece nos arquivos de cena) e chame a sua função. Comandos que o player não
  conhece aparecem como "** cmd to implement **" no Console (F12).

EFEITO NOVO PARA AS REGRAS
  effects.js, função applyEffect(): acrescente um "else if (e.effect === 'meuEfeito')" e
  escreva a função. Depois use "meuEfeito" no effects-rules.js.

ETIQUETA NOVA NOS TEXTOS (como [r] ou [ll])
  text.js, função setText(): acrescente um "else if (tag === 'minhaTag')".

ARQUIVO .js NOVO
  Crie o arquivo em player\js e acrescente <script src="player/js/NOME.js"></script> no fim do
  ScenePlayer.html, ANTES de main.js.

REGRAS DE COMENTÁRIO PARA O SEU CÓDIGO
  .js: // comentário de uma linha   ou   /* vários... linhas */      .css: /* comentário */
  .html: <!-- comentário -->    (dentro de um comentário HTML não pode haver dois hifens seguidos)


------------------------------------------------------------------------------------------
 K. GALERIA DE CARTAS (aba "Cards")
------------------------------------------------------------------------------------------
No topo da página há duas abas: "Player" (a tela do jogo) e "Cards" (a galeria).

COMO USAR
  1. Clique na aba "Cards". Você vê uma grade de ícones pequenos (um por carta).
  2. Filtre pela busca (nome ou ID), pelo tipo (Beast / God / Demon), pela raridade, ou use as
     caixas "Only cards with scenes" e "Only cards with my data". "Sort" muda a ordem.
  3. Clique em um ícone: do lado direito abre a carta, com a imagem de corpo inteiro (PNG transparente),
     o nome, a raridade, o tipo, o ID, o balão com a FRASE (que toca a voz sozinha), a descrição, os
     detalhes e os botões das CENAS dela. No celular, o painel cobre a tela toda (botão × para fechar).
  4. Clicar na imagem da carta passa para a próxima frase (se a carta tiver várias) e toca a voz.
     O botão ▶ repete a frase, e o alto-falante liga/desliga a voz da galeria.
  5. Teclas: seta para esquerda / direita = carta anterior / próxima; Esc = fechar.
  6. Os botões "Scene N" tocam a cena (o player volta para a aba Player sozinho).
  Ao trocar para a aba Cards, a cena que estava tocando é parada.

DE ONDE VÊM AS IMAGENS (settings.js, bloco "GALERIA DE CARTAS")
  CARD_IMAGES_BASE ...... a pasta das imagens das cartas. O "../" no começo significa "uma pasta acima" da pasta
                          do ScenePlayer.html. No seu computador as imagens ficam em  DP\imgs\cdn00...\card  ao
                          lado da pasta Organização, por isso o valor padrão já funciona. Se você mover as imagens,
                          troque aqui (por exemplo "./imgs/cdn00.drapro-nutaku.dmmgames.com/imgs/image/hidden/sp/card").
  CARD_ICON_SOURCES ..... os ícones. O player tenta  icon\{id}.png ; se não existir, xsmall\{id}0.jpg ; depois small\{id}0.jpg.
                          Se nenhum existir, mostra só o número do ID. {id} vira o ID da carta.
  CARD_BODY_SOURCES ..... a imagem de corpo inteiro: mypage\{id}{stage}.png (PNG transparente) e, se faltar, large\{id}{stage}.jpg.
  CARD_STAGES ........... as "versões" procuradas (0 a 4). Só as que existem ganham um botão numerado no painel.
  CARD_DEFAULT_STAGE .... a versão mostrada primeiro (se não existir, a primeira que existir).
  CARD_VOICE_TEMPLATE ... a voz padrão da frase: 1300100/1300100_f01_1 ({n} é o número da frase).
  CARD_AUTOPLAY_VOICE ... true = a voz toca ao abrir a carta (como no jogo); false = só ao clicar.

A LISTA DE CARTAS (ID e nome)
  O player precisa saber quais cartas existem. Escolha um jeito:
  1) Na aba Cards, aperte "Load CardID.xml" e escolha o arquivo CardID.xml. A lista é lida na hora e FICA
     guardada na memória do navegador (você faz isso uma vez só, neste navegador).
  2) Gere o arquivo player\js\cards-list.js (assim a lista fica fixa, em qualquer navegador). O comando está
     escrito dentro do próprio arquivo cards-list.js.

A FRASE, A DESCRIÇÃO E OS DETALHES  (player\js\cards-data.js)
  O jogo original não guardava esses textos em arquivo, então você os escreve. Passo a passo:
    1. Abra a carta na aba Cards.
    2. Clique em "Copy data template": ele copia para a área de transferência um bloco pronto, com o ID e o nome
       da carta já preenchidos.
    3. Abra player\js\cards-data.js no VS Code ou Bloco de Notas e cole o bloco DENTRO das chaves { } do
       CARDS_DATA (o bloco já termina com a vírgula).
    4. Preencha entre as aspas:
           "1300100": {
               name: "Ancient Dragon",
               phrase: { text: "A frase da carta.", voice: "1300100_f01_1" },
               description: "A descrição da carta.",
               details: { "Illustrator": "Nome", "Skill": "Fogo" }
           },
    5. Salve e recarregue com Ctrl+F5. A carta passa a mostrar o texto e entra no filtro "Only cards with my data".
  - "name" é opcional: troca o nome que veio do CardID.xml.
  - "voice" é o NOME do arquivo de voz sem extensão (.aac/.ogg), da pasta sound\ID da carta. Para escolher outra
    voz da carta, troque o número: 1300100_f01_3. Sem "voice" vale a CARD_VOICE_TEMPLATE (f01_1).
  - Para UMA CARTA COM VÁRIAS FRASES, use "phrases" (uma por clique na imagem):
           phrases: [
               { text: "Primeira frase.", voice: "1300100_f01_1" },
               { text: "Segunda frase.",  voice: "1300100_f01_2" }
           ],
  - "details" são linhas extras: "nome do detalhe": "valor". Pode ter quantas quiser, ou nenhuma.
  - Atenção às aspas e vírgulas. Aspas DENTRO de um texto precisam de barra:  \"  . Quebra de linha: \n
  - Se a página parar de funcionar depois de editar, F12 > Console mostra a linha do erro (quase sempre vírgula ou aspas).
  - Cartas que você não preencheu mostram um aviso em cinza no lugar do texto (a voz padrão ainda toca).

------------------------------------------------------------------------------------------
 L. CENAS QUE EXISTEM DE CADA CARTA  (scenes-list.js)
------------------------------------------------------------------------------------------
O navegador não consegue "olhar dentro de uma pasta", por isso a lista das cenas é gerada UMA VEZ por um comando
e guardada em player\js\scenes-list.js. Com ela, a aba Cards mostra em cada carta SÓ as cenas que existem
(com a legenda "a+h", "h"...), uma bolinha verde nos ícones das cartas com cenas e o filtro "Only cards with scenes".
Sem a lista, aparecem os botões Scene 1, 2 e 3 em todas as cartas, com um aviso.

COMO GERAR (e de novo quando acrescentar ou apagar cenas): abra o PowerShell e rode as 3 linhas (o comando
também está escrito dentro do próprio scenes-list.js). Troque só o caminho da 1ª linha pela pasta dest\adult do seu jogo:

   cd "C:\Users\User\Downloads\Documentos Concorrente\Provas TCE 01\DP\Organização\cdn00.drapro-nutaku.dmmgames.com\static\adv\dest\adult"
   $n = (Get-ChildItem -Filter pnovel.config_*.js).BaseName -join " "
   Set-Content -Encoding UTF8 "..\..\..\..\..\player\js\scenes-list.js" "var SCENE_FILES = `"$n`".split(`" `");"

Depois recarregue com Ctrl+F5.


==========================================================================================
 6. COMO É UM ARQUIVO DE CENA
==========================================================================================

Os arquivos pnovel.config_ID_N_a.js / _h.js (cenas H) e os da pasta mainStory são uma LISTA de
comandos, executados na ordem. Exemplo (simplificado):

   { cmd:"peroperostart" },                         início da cena
   { cmd:"showBG", value:"bg5" },                   mostra o fundo bg5.jpg
   { cmd:"ShowChara", value:"1300100", opt:{pos:"center"} },   personagem entra no centro
   { cmd:"talk_char", value:"1300100" },            agora ELA fala (nome na placa)
   { cmd:"setText", value:"Olá![pg]" },             escreve o texto; [pg] = espera o clique
   { cmd:"end" }                                    fim

Comandos que o player entende (veja commands.js):
  pg ..................... quebra de página (espera o clique). value:true no início = faixa TAP.
  peroperostart .......... início: deixa a tela limpa.        end .......... fim da cena.
  showBG ................. mostra um fundo.                    shakeBG ...... fundo balança.
  ShowChara / HideChara .. personagem aparece (fade) / some.   opt.pos = left, center, right.
  ShowCharaFrameIn / HideCharaFrameOut / moveChara .. entrar / sair / mover deslizando.
  changeCharaBody ........ troca a expressão/pose (opt.type).
  talk_char .............. quem fala: nome na placa; os outros escurecem.
  setText ................ o texto (etiquetas: [pg] [r] [ll] [pname] [color:..][/color] [size:..][/size]).
  playVoice / loadVoice .. toca a voz / (pré-carregar: ignorado).
  showMV / hideMV ........ começa / para uma animação H (speed: slow, normal, fast).
  onWhiteOut / offWhiteOut / onBlackOut / offBlackOut ... tela branca/preta vai e volta.
  moveEffect ............. jump / vibes / vibe.   zoomChara / resetZoomChara ... zoom da câmera.
  showStageInfo .......... (ignorado, como no jogo).

Ainda NÃO implementados (só avisam no Console): face, emotion (os balões de emoção) e
addBackEffect. Escolhas de rota (routeChange) não existem no jogo original.

Cena H = 2 partes: a "a" (vertical, introdução) e a "h" (horizontal). O player toca "a" e depois
"h" sozinho. Se a "a" não existir, vai direto para a "h".


==========================================================================================
 7. SOLUÇÃO DE PROBLEMAS
==========================================================================================

 SINTOMA                                CAUSA PROVÁVEL / O QUE FAZER
 -------------------------------------  ----------------------------------------------------------
 A página abre mas nada carrega         O ScenePlayer.html não está AO LADO da pasta cdn00...
 ("Could not load the file...")         A mensagem mostra o endereço procurado: confira esse caminho.
 Página sem visual (tudo bagunçado)     A pasta "player" não está ao lado do ScenePlayer.html,
                                        ou o nome de uma pasta mudou.
 Mudei um arquivo e nada mudou          Aperte Ctrl+F5 (recarregar sem usar a memória do navegador).
 Mudei e quebrou tudo                   F12 > Console: veja o arquivo e a linha em vermelho. Provável
                                        vírgula, aspas ou chave apagada. Ctrl+Z, ou volte o backup.
 Linha laranja "Missing files (N)"      Esses arquivos não existem no seu computador. A cena toca
                                        mesmo assim, só sem aquela imagem. O endereço é mostrado.
 Cena H não aparece / sem animação      Falta a folha da animação (..._mv_N_pc.jpg). Veja "Missing files".
 Não há som                             Marque "Voices"; as vozes só existem para cartas SR ou
                                        superiores; confira a pasta sound.
 O texto não avança                     Clique na tela ou aperte Espaço/Enter. Se o modo Auto estiver
                                        ligado, o botão AUTO da tela está aceso.
 Esperando e nada acontece              Provavelmente a faixa TAP (cinza no meio da tela): clique.
 A janela de som aparece em toda cena   Ela só aparece uma vez por abertura da página; abrir a página
                                        de novo faz perguntar de novo.
 Caracteres estranhos nos acentos       O arquivo foi salvo em outra codificação. Salve como UTF-8.
 Minhas imagens da interface não entram Nome diferente do que está no quadro da seção 5D, pasta errada,
                                        ou não recarregou com Ctrl+F5. Letras maiúsculas e minúsculas
                                        e a extensão .png importam para o nome.
 Efeitos automáticos não acontecem      Caixa "Auto effects" desmarcada; o personagem não está em
                                        "moods" (regra 2); o texto não tem palavras da regra 3.
 Efeito automático demais               Aumente "cooldown" em effects-rules.js ou desmarque "Auto effects".


 Aba Cards vazia ("No card list yet")   Carregue o CardID.xml (botão "Load CardID.xml") ou preencha
                                        cards-list.js (veja 5K).
 Os ícones só mostram números           A pasta das imagens não foi achada: confira CARD_IMAGES_BASE e
                                        CARD_ICON_SOURCES em settings.js (o "../" sobe uma pasta).
 "No image found for this card"         Confira CARD_BODY_SOURCES e CARD_STAGES (settings.js) e se existe
                                        mypage\ID0.png (ou large\ID0.jpg) para essa carta.
 A frase aparece em cinza               A carta ainda não foi escrita no cards-data.js (veja 5K).
 A voz da carta não toca                O alto-falante da galeria está cortado (🔇), ou não existe
                                        o arquivo ID_f01_N na pasta sound\ID da carta.
 Todas as cartas mostram Scene 1, 2, 3  O scenes-list.js está vazio: gere-o com o comando de 5L.

==========================================================================================
 8. O QUE NÃO MEXER
==========================================================================================

  - Os "id" no ScenePlayer.html (ex.: id="pnovel-message"): o código e o CSS dependem deles.
  - Os números de tamanho/posição 417, 320, 416 e as posições de botão/janela do screen.css,
    a menos que você ajuste tudo em conjunto (vêm do jogo original).
  - As três linhas "var $ = {}; $.extend = ...; var config;" do settings.js.
  - A ordem dos <script> no fim do ScenePlayer.html (main.js tem de ser o último).
  - O "return" do comando "end" em commands.js.
  - Nada de import / export nos .js.
  - Os arquivos do jogo (pasta cdn00...): o player só LÊ esses arquivos, nunca os altera.


==========================================================================================
 9. GLOSSÁRIO
==========================================================================================

  Cena "a" / "h" ........ as duas partes de uma cena H: "a" = introdução vertical; "h" = cena horizontal.
  Cena de história ....... arquivos da pasta mainStory (main_37, area1_1...).
  Formato vertical ....... 320x416, usado nas histórias.   Horizontal ... 417x320, cenas H.
  pos-side ............... "posição de lado" = o formato HORIZONTAL (nome vindo do jogo original).
  pos-top ................ janela de texto no TOPO da tela (só horizontal).
  [pg] ................... "page break": o texto espera o clique e é apagado.
  TAP .................... a faixa cinza que espera o seu 1º clique antes da cena.
  Auto ................... avança o texto sozinho (botão AUTO).
  Preload ................ carregar todas as imagens antes da cena começar.
  Skin ................... a "pele" da interface: janela, placa do nome, botões.
  Humor / mood ........... a expressão de um personagem, nas regras dos efeitos automáticos.
  Aba Cards .............. a galeria de cartas.   Versão (stage) ... as imagens 0 a 4 de uma mesma carta.
  Console (F12) .......... a janela técnica do Chrome onde os erros aparecem.
  Cache .................. a memória do navegador; Ctrl+F5 a ignora.
  ms ..................... milissegundo. 1000 ms = 1 segundo.
  px ..................... pixel.   Hexadecimal (#34bce3) = um código de cor.


==========================================================================================
 10. VERSÕES E CRÉDITOS
==========================================================================================

  3.4.0  Galeria de cartas (aba Cards): ícones com filtros, carta aberta com corpo inteiro, frase com voz,
         descrição e detalhes (cards-data.js), cenas que existem em cada carta (scenes-list.js).
  3.3.1  Todos os arquivos comentados em português + este manual completo (o código não mudou).
  3.3.0  Player dividido em HTML + CSS + JS, com comentários e este manual. Efeitos automáticos.
         GIF do loading. Detecção das imagens da interface arquivo por arquivo.
  3.2.0  Painel "Stories" com as 1.552 histórias (categorias, filtro, Prev/Next, próximo automático).
  3.1.0  Janela, placa do nome e botões redesenhados a partir de uma captura do jogo.
  3.0.0  Tela com a geometria real do jogo (vertical/horizontal), personagens lado a lado,
         escurecimento, efeitos de movimento, loading, janela de som, história principal.
  2.1.0  Motor de cenas cancelável, texto com clique como no jogo, pré-carregamento.
  2.0.2  Correção dos erros do player original (velocidade das animações, etc.).

  Player original (ScenePlayer / AnimPlayer): Noli.   Clique para avançar: Pimgd.
  Os arquivos, imagens e vozes do jogo pertencem aos seus donos; o player só os lê.
==========================================================================================
