/* ============================================================================
 *  settings.js  -  CONFIGURAÇÕES
 * ----------------------------------------------------------------------------
 *  O QUE É
 *    Todos os números e caminhos de pasta que você provavelmente vai querer mudar.
 *    Quase tudo aqui foi copiado do jogo original (pnovel.js), por isso os valores
 *    padrão deixam o player parecido com o jogo.
 *
 *  COMO EDITAR
 *    1. Abra este arquivo no Bloco de Notas ou no VS Code.
 *    2. Mude SÓ o número (ou o texto entre aspas) que fica depois dos ":" ou do "=".
 *    3. Salve (Ctrl+S) e, no Chrome, recarregue a página com Ctrl+F5.
 *    Se algo parar de funcionar, aperte F12 no Chrome, abra a aba "Console" e veja a mensagem em vermelho.
 *
 *  REGRAS
 *    - Tempos estão em MILISSEGUNDOS: 1000 = 1 segundo, 500 = meio segundo.
 *    - Não apague as vírgulas no fim das linhas, nem as chaves { } e os ponto-e-vírgula.
 *    - As cores e os tamanhos da tela NÃO ficam aqui: ficam na pasta player/css.
 * ============================================================================ */

//////////////////////////////////////////////////////////////////////
// VELOCIDADES E TEMPOS DO JOGO
// (os nomes entre parênteses são os nomes que o jogo original usava)
//////////////////////////////////////////////////////////////////////
var GAME = {

	// Tempo para "digitar" cada letra do texto, em ms. O jogo usa 5.
	// Maior = texto aparece mais devagar. 0 = o texto aparece de uma vez.
	// (Este é o valor "de fábrica"; o campo "Text speed" da página, ao lado, vale por cima dele
	//  e o número inicial desse campo fica no ScenePlayer.html.)
	TEXT_SPEED: 5,

	// MODO AUTO: quanto tempo esperar depois que um texto termina, antes de ir para o próximo (ms).
	// 2000 = 2 segundos. Aumente se o Auto estiver passando rápido demais para você ler.
	AUTO_TEXT_WAIT: 2000,

	// MODO AUTO com as vozes DESLIGADAS: quanto tempo esperar em cada fala (ms), já que não há voz para marcar o ritmo.
	VOICE_OFF_AUTO_DELAY: 4000,

	// MODO AUTO com as vozes LIGADAS: quanto tempo esperar depois que a voz termina (ms).
	AFTER_VOICE_DELAY: 500,

	// Tamanho da pausa da etiqueta [ll] que aparece dentro de alguns textos (ms).
	LL_WAIT: 300,

	// Duração do "aparecer aos poucos" (fade) do personagem no comando ShowChara (ms).
	CHARA_FADE: 500,

	// Duração do deslizar do personagem nos comandos ShowCharaFrameIn, HideCharaFrameOut e moveChara (ms).
	CHARA_SLIDE: 500,

	// Margem lateral dos personagens (em pixels do jogo). Posição "left" = -112 e "right" = largura da tela - 417 + 112.
	// É o valor do jogo original. Mexer nisto afasta ou aproxima os personagens das bordas.
	CHARA_MARGIN: 112,

	// Brilho do personagem que NÃO está falando. 1 = brilho normal (sem escurecer), 0.75 = 25% mais escuro (como o jogo),
	// 0.5 = bem escuro.
	DARK_LEVEL: 0.75,

	// Duração padrão da tela branca / preta (onWhiteOut, onBlackOut...) quando o arquivo da cena não diz a duração (ms).
	FLASH_DEFAULT: 500,

	// Velocidade da animação H quando a cena não diz a velocidade: tempo de cada quadro (ms).
	DEFAULT_FRAME_INTERVAL: 100,

	// VELOCIDADE DAS ANIMAÇÕES H (comando showMV).
	// Cada número é o tempo de cada QUADRO em ms: MENOR = animação MAIS RÁPIDA.
	// A cena escolhe slow (lenta), normal ou fast (rápida); a caixa "Frame rate" da página escolhe a linha (24fps ou 16fps).
	// Valores do jogo original. Exemplo: para deixar a animação "fast" mais rápida, troque o 20 por 15.
	FRAME_INTERVALS: {
		"24fps": { slow: 60, normal: 41, fast: 20 },
		"16fps": { slow: 80, normal: 62, fast: 30 }
	}
};

//////////////////////////////////////////////////////////////////////
// PASTAS
// Os caminhos começam com "./" = a pasta onde está o ScenePlayer.html.
// Só mude se você mudar as pastas do jogo de lugar.
//////////////////////////////////////////////////////////////////////

// Pasta principal do jogo (as outras pastas abaixo são "filhas" desta).
var BASE = "./cdn00.drapro-nutaku.dmmgames.com/static";

// Folhas das animações H (arquivos ..._mv_1.jpg, ..._mv_1_pc.jpg).
var animeimagePath = BASE + "/adv/data/pnovel/animeimage";

// Imagens dos personagens (chara/ID/...png).
var fgimagePath = BASE + "/adv/data/pnovel/fgimage";

// Imagens de fundo (bg5.jpg, black.jpg...).
var bgPath = BASE + "/adv/data/pnovel/bgimage";

// Vozes (.aac e .ogg).
var voicePath = BASE + "/adv/data/pnovel/sound";

// Imagens da interface (janela de texto, botões). É aqui que o player procura as SUAS imagens.
var uiimagePath = BASE + "/adv/data/pnovel/uiimage";

// Arquivos das cenas H (pnovel.config_ID_N_a.js e _h.js).
var adultPath = BASE + "/adv/dest/adult";

// Arquivos da história principal e dos eventos (main_37.js, area1_1.js...).
var storyPath = BASE + "/adv/dest/mainStory";

// IMAGEM DO LOADING: um GIF / PNG / WebP que aparece ao lado do texto "Loading.....".
// Coloque o seu arquivo neste caminho (pasta "player", arquivo "loading.gif") ou troque o caminho/nome aqui.
// Se o arquivo não existir, nada aparece. O tamanho da imagem se muda em css/screen.css (variável --loading-gif-height).
var LOADING_IMAGE = "./player/loading.gif";

//////////////////////////////////////////////////////////////////////
// NÃO MEXA nas três linhas abaixo.
// Os arquivos de cena do jogo foram feitos para usar a biblioteca jQuery ("$.extend").
// Esta linha imita só o pedaço de que eles precisam. "config" é onde cada arquivo de cena deixa o seu conteúdo.
//////////////////////////////////////////////////////////////////////
var $ = {};
$.extend = function(a, b) { return Object.assign(a, b); };
var config;

// LISTA DAS IMAGENS DA INTERFACE que o player procura na pasta uiimage (veja o arquivo skin.js).
// Cada nome é um arquivo "nome.png". Só acrescente um nome aqui se for criar uma imagem nova
// (e depois ligue-a no css/skin-images.css).
var UI_IMAGES = ["adv_yoko_down", "adv_yoko_up", "adv_yoko_down_tab", "adv_yoko_up_tab", "adv_tate", "btn_next", "btn_yes", "btn_no",
	"ougi_table", "btn_adv_play_off", "btn_adv_voice_off", "btn_adv_tate_play_off", "btn_adv_tate_voice_off"];

//////////////////////////////////////////////////////////////////////
// GALERIA DE CARTAS (aba "Cards")
// Os endereços das imagens usam "modelos": {id} vira o ID da carta (ex.: 1300100) e {stage} vira a versão da imagem (0 a 4).
//////////////////////////////////////////////////////////////////////

// A pasta das imagens das cartas. Aqui o caminho começa com "../" = "uma pasta acima" da pasta onde está o ScenePlayer.html
// (no seu computador as imagens ficam em DP\imgs\..., ao lado da pasta Organização).
// Se você copiar a pasta imgs para dentro da pasta do ScenePlayer.html, troque o começo por "./imgs/...".
var CARD_IMAGES_BASE = "../imgs/cdn00.drapro-nutaku.dmmgames.com/imgs/image/hidden/sp/card";

// ÍCONES da grade: o player tenta o primeiro modelo; se o arquivo não existe, tenta o seguinte; se nenhum existe, mostra só o número do ID.
var CARD_ICON_SOURCES = ["icon/{id}.png", "xsmall/{id}0.jpg", "small/{id}0.jpg"];

// IMAGEM DE CORPO INTEIRO do painel: o primeiro modelo é o PNG de fundo transparente (pasta mypage); o segundo (large) é uma
// alternativa (JPG, sem transparência) usada só quando o PNG não existe.
var CARD_BODY_SOURCES = ["mypage/{id}{stage}.png", "large/{id}{stage}.jpg"];

// As versões (sufixo da imagem) que o player procura em cada carta. Só as que existirem ganham um botão no painel.
var CARD_STAGES = [0, 1, 2, 3, 4];

// A versão mostrada quando a carta é aberta (se ela não existir, vale a primeira que existir).
var CARD_DEFAULT_STAGE = 0;

// Voz da frase, quando o cards-data.js não diz qual é: caminho dentro da pasta das vozes (sem extensão).
// {n} é o número da frase (1, 2, 3...). Ex.: 1300100/1300100_f01_1
var CARD_VOICE_TEMPLATE = "{id}/{id}_f01_{n}";

// true = a voz da frase toca assim que você abre a carta (como no jogo). false = só toca ao clicar na imagem ou no botão ▶.
var CARD_AUTOPLAY_VOICE = true;
