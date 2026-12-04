/* ============================================================================
 *  loader.js  -  CARREGA OS ARQUIVOS DE CENA E DE HISTÓRIA
 * ----------------------------------------------------------------------------
 *  O QUE É: Os arquivos das cenas (pnovel.config_ID_N_a.js, pnovel.config_ID_N_h.js e os da pasta mainStory) são pequenos programas em JavaScript
 *      que, ao serem lidos, deixam o conteúdo da cena na variável "config". Este arquivo faz a leitura e entrega o resultado ao runner.js.
 *  O QUE VOCÊ PODE MUDAR AQUI: As mensagens de erro (em inglês) dentro de setStatus(...). Para as cenas H, o nome do arquivo é montado em loadStoryById().
 *  NÃO MEXA: O truque de "config = undefined" antes da leitura (cada arquivo começa de um objeto limpo).
 *  TRABALHA JUNTO COM: runner.js (startRun / stopRun), overlays.js (showLoading), layout.js (setStatus).
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Carregando um arquivo de cena ou de história
//////////////////////////////////////////////////////////////////////
/*
 * loadConfigFile(src, meta, opts)
 * O QUE FAZ: Lê UM arquivo de cena ou de história. Cancela a cena que estivesse tocando, mostra a tela de loading, cria uma tag <script> com o
 *      endereço do arquivo e, quando ele termina de ler, entrega o "config" para startRun(). Se o arquivo não existir mostra o erro.
 * PARÂMETROS: src = endereço do arquivo.
 *      meta = { scene, type }  (type é "a", "h" ou "story").
 *      opts.chain = true quando é a passagem automática da parte "a" para a parte "h" (a tela não é limpa).
 *      opts.onMissing = função chamada se o arquivo não existir.
 * QUANDO RODA: Sempre que você aperta Scene 1/2/3, Play, Prev ou Next.
 */
function loadConfigFile(src, meta, opts) {
	opts = opts || {};
	if (document.activeElement && document.activeElement.blur) {
		document.activeElement.blur();	// Tira o foco do botão, para Espaço / Enter não apertarem o botão de novo
	}
	stopRun(!!opts.chain);
	let myLoad = ++loadSeq;
	setStatus("");
	byId('loadWarnings').textContent = "";
	setIdle(false);
	showLoading(true, "");
	// Zera a variável "config": cada arquivo de cena precisa começar de um objeto limpo, senão sobraria coisa da cena anterior.
	config = undefined;	// Cada arquivo de cena começa de um objeto limpo

	let script = document.createElement('script');
	// Os arquivos de cena têm texto com acentos e japonês: precisam ser lidos como UTF-8.
	script.charset = "UTF-8";
	script.addEventListener("load", function() {
		script.parentElement && script.parentElement.removeChild(script);
		if (myLoad !== loadSeq) {
			return;	// Você cancelou (ou pediu outra coisa) enquanto este arquivo carregava
		}
		let cfg = config;
		if (!cfg || !cfg.scenario) {
			showLoading(false);
			setIdle(true);
			setStatus("The scene file is not valid: " + src, true);
			return;
		}
		startRun(cfg, meta.scene, meta.type, meta);
	}, false);
	script.addEventListener("error", function() {
		script.parentElement && script.parentElement.removeChild(script);
		if (myLoad !== loadSeq) {
			return;
		}
		if (opts.onMissing) {
			opts.onMissing();
			return;
		}
		showLoading(false);
		setIdle(true);
		setStatus("Could not load the file: " + src, true);
	}, false);
	// Ao definir o endereço, o navegador começa a ler o arquivo. Os eventos "load" (leu) e "error" (não achou) acima respondem.
	script.src = src;
	document.documentElement.prepend(script);
}

/*
 * loadStoryById(pSceneId, pType, opts)
 * O QUE FAZ: Monta o nome do arquivo de uma cena H a partir do Card ID digitado e carrega-o.
 *      Exemplo: Card 1300100, cena 2, tipo "a"  ->  pnovel.config_1300100_2_a.js
 * PARÂMETROS: pSceneId = 1, 2 ou 3 (os botões Scene 1/2/3).
 *      pType = "a" (parte vertical de introdução) ou "h" (a cena horizontal).
 * DICA: Se a parte "a" não existir, o player vai direto para a parte "h". Para suportar uma 4ª cena, acrescente um botão no ScenePlayer.html chamando loadStoryById(4, "a").
 */
function loadStoryById(pSceneId, pType, opts) {
	let cardId = byId('inputCardId').value.trim();
	if (cardId == "") {
		setStatus("Please enter a Card ID first", true);
		return;
	}
	let src = adultPath + "/pnovel.config_" + cardId + "_" + pSceneId + "_" + pType + ".js";
	loadConfigFile(src, { scene: pSceneId, type: pType }, {
		chain: opts && opts.chain,
		onMissing: pType == "a" ? function() {
			// Algumas cenas só têm a parte "h"
			console.warn("No " + src + ", trying the 'h' part directly");
			loadStoryById(pSceneId, "h", { chain: true });
		} : null
	});
}


/*
 * stopScene()
 * O QUE FAZ: Para tudo: ignora arquivos que ainda estavam carregando, cancela a cena que está tocando e volta para a tela vazia.
 * QUANDO RODA: Botão "Stop".
 */
function stopScene() {
	loadSeq++;	// Ignora qualquer arquivo de cena que ainda esteja carregando
	stopRun(false);
	finishToIdle();
}

/*
 * finishToIdle()
 * O QUE FAZ: Limpa a tela e mostra o aviso "No scene playing". É o estado de "nada tocando".
 */
function finishToIdle() {
	clearStage();
	setIdle(true);
}

