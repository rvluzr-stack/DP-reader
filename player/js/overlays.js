/* ============================================================================
 *  overlays.js  -  TELAS POR CIMA DO JOGO: LOADING, TAP E "SOUND CONFIRMATION"
 * ----------------------------------------------------------------------------
 *  O QUE É: As três coisas que o jogo original mostra antes de uma cena: a tela preta "Loading.....", a janela "Sound Confirmation" (Yes / No)
 *      e a faixa "TAP" que espera o seu primeiro clique.
 *  O QUE VOCÊ PODE MUDAR AQUI: O texto fica no ScenePlayer.html; o visual no css/screen.css (e css/skin-drawn.css / skin-images.css).
 *  TRABALHA JUNTO COM: runner.js (chama estas funções), css/screen.css.
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Tela de loading e janela "Sound Confirmation"
//////////////////////////////////////////////////////////////////////
/*
 * showLoading(show, count)
 * O QUE FAZ: Mostra ou esconde a tela preta de "Loading.....". O número pequeno embaixo (ex.: "12 / 57") diz quantas imagens já foram carregadas.
 * PARÂMETROS: show = true para mostrar, false para esconder.
 *      count = o texto pequeno de progresso (ou "" para nenhum).
 */
function showLoading(show, count) {
	byId('pnovel-loading').style.display = show ? "block" : "none";
	byId('pnovel-loading-count').textContent = count || "";
}

/*
 * showTap(show)
 * O QUE FAZ: Mostra ou esconde a faixa branca "TAP", que aparece no começo de cada cena esperando o seu clique (como no jogo).
 */
function showTap(show) {
	byId('tapObi').style.display = show ? "block" : "none";
}

/*
 * askSound(ctx)
 * O QUE FAZ: Mostra a janela "Sound Confirmation" e espera você escolher Yes ou No. Só pergunta na PRIMEIRA cena depois de abrir a página.
 * DICA: Para perguntar em TODA cena, como o jogo original, veja a dica em state.js (soundAnswered).
 */
async function askSound(ctx) {
	if (soundAnswered) {
		return;
	}
	byId('pnovel-audio-checkF').style.display = "block";
	await new Promise(function(resolve, reject) {
		pendingSound = resolve;
		ctx.signal.addEventListener('abort', function() {
			pendingSound = null;
			byId('pnovel-audio-checkF').style.display = "none";
			reject(new Aborted());
		}, { once: true });
	});
}

/*
 * answerSound(yes)
 * O QUE FAZ: Quando você clica em Yes ou No na janela: liga/desliga as vozes (caixa "Voices"), fecha a janela e deixa a cena continuar.
 * PARÂMETROS: yes = true para Yes (com som), false para No.
 */
function answerSound(yes) {
	byId('cbVoices').checked = !!yes;
	onVoiceCheckbox();
	soundAnswered = true;
	byId('pnovel-audio-checkF').style.display = "none";
	if (pendingSound) {
		let resolve = pendingSound;
		pendingSound = null;
		resolve();
	}
}

