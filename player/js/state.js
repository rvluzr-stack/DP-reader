/* ============================================================================
 *  state.js  -  VARIÁVEIS GLOBAIS
 * ----------------------------------------------------------------------------
 *  O QUE É: As "anotações" que o player consulta o tempo todo: qual cena está tocando, qual animação está rodando, se o
 *      pop-up de som já foi respondido... Todos os outros arquivos leem e escrevem estas variáveis.
 *  NÃO MEXA: Quase nada aqui precisa mudar. Apagar ou renomear uma variável quebra os outros arquivos.
 * ============================================================================ */
/*
 * currentCtx  (a cena que está tocando AGORA)
 * É um "pacote" criado por startRun() (runner.js) com tudo da cena atual: o conteúdo do arquivo, as imagens carregadas,
 * os personagens na tela, o botão de cancelar etc. Vale null (vazio) quando não há cena tocando.
 */
var currentCtx = null;
/*
 * loadSeq  (contador de carregamentos)
 * Sobe 1 a cada vez que você pede uma cena nova ou aperta Stop. Serve para ignorar um arquivo de cena que
 * ainda estava carregando quando você já mudou de ideia.
 */
var loadSeq = 0;
/*
 * movie  (a animação H que está rodando)
 * Guarda a folha de animação, o quadro atual e o relógio do showMV (movie.js). Vale null quando não há animação.
 */
var movie = null;
/*
 * context2d  (o "pincel" do canvas)
 * O canvas #animCanvas é onde as animações H são desenhadas. Este é o objeto usado para desenhar nele.
 * É preenchido em init() (main.js).
 */
var context2d;
/*
 * soundAnswered  (já respondeu o pop-up "Sound Confirmation"?)
 * O pop-up só aparece UMA vez por abertura da página. Depois disso vale true.
 * Para o pop-up aparecer em TODAS as cenas, como no jogo original, troque o "true" por "false" na função answerSound()
 * (overlays.js).
 */
var soundAnswered = false;
/*
 * pendingSound  (a cena que está esperando você responder o pop-up de som)
 * Guarda a "continuação" da cena enquanto o pop-up está na tela. Uso interno.
 */
var pendingSound = null;

/*
 * byId(id)
 * O QUE FAZ: Atalho: byId("x") é o mesmo que document.getElementById("x"), isto é, devolve o elemento da página que tem aquele id.
 *      É usado em todo o código para não repetir o nome comprido.
 * PARÂMETROS: id = o nome do elemento no ScenePlayer.html (por exemplo "pnovel-message").
 */
function byId(id) {
	return document.getElementById(id);
}
