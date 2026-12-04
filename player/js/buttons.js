/* ============================================================================
 *  buttons.js  -  BOTÕES DENTRO DA TELA DO JOGO
 * ----------------------------------------------------------------------------
 *  O QUE É: Os botões AUTO, SOM, PULAR e a aba de esconder a janela, que ficam em cima da tela do jogo (como no jogo original).
 *  O QUE VOCÊ PODE MUDAR AQUI: A posição e o visual dos botões ficam no css/screen.css (posição) e css/skin-drawn.css (visual). Aqui só ficam as AÇÕES.
 *  TRABALHA JUNTO COM: ScenePlayer.html (cada botão chama uma destas funções), css/skin-drawn.css.
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Botões dentro da tela do jogo
//////////////////////////////////////////////////////////////////////
/*
 * syncButtons()
 * O QUE FAZ: Atualiza a aparência dos botões conforme o estado: AUTO aceso quando o modo Auto está ligado; SOM riscado quando as vozes estão desligadas.
 *      (liga/desliga a classe "is-on" / "is-off" nos botões)
 */
function syncButtons() {
	let auto = isAuto();
	let off = !voicesOn();
	['pnovel-auto-btn', 'pnovel-auto-btn-img'].forEach(function(id) { byId(id).classList.toggle('is-on', auto); });
	['pnovel-sound-btn', 'pnovel-sound-btn-img'].forEach(function(id) { byId(id).classList.toggle('is-off', off); });
}

/*
 * onAutoButton(e)
 * O QUE FAZ: Botão AUTO: alterna entre o modo Click e o modo Auto.
 */
function onAutoButton(e) {
	e.stopPropagation();
	byId('advanceMode').value = isAuto() ? "click" : "auto";
	onModeChange();
}

/*
 * onSoundButton(e)
 * O QUE FAZ: Botão de SOM (nota musical): liga/desliga as vozes. Ao desligar, o Auto também é desligado.
 */
function onSoundButton(e) {
	e.stopPropagation();
	byId('cbVoices').checked = !voicesOn();
	onVoiceCheckbox();
}

/*
 * HIDE_ELEMENTS  (o que some quando você esconde a janela)
 * Os ids dos elementos que recebem a classe "hide" ao apertar a aba de esconder.
 */
var HIDE_ELEMENTS = ['pnovel-message', 'pnovel-speaker', 'pnovel-skip-btn', 'pnovel-sound-btn', 'pnovel-sound-btn-img',
	'pnovel-hide-btn', 'pnovel-hide-btn-img', 'pnovel-auto-btn', 'pnovel-auto-btn-img'];

/*
 * onHideButton(e)
 * O QUE FAZ: Aba de esconder/mostrar a janela de texto (só no formato horizontal): alterna a classe "hide" nos elementos de HIDE_ELEMENTS, para você ver a imagem inteira.
 */
function onHideButton(e) {
	e.stopPropagation();
	HIDE_ELEMENTS.forEach(function(id) { byId(id).classList.toggle('hide'); });
}

/*
 * showWindow()
 * O QUE FAZ: Mostra a janela de texto de novo (tira a classe "hide"). É chamada ao limpar a tela, para uma cena nova sempre começar com a janela visível.
 */
function showWindow() {
	HIDE_ELEMENTS.forEach(function(id) { byId(id).classList.remove('hide'); });
}

/*
 * onSkipButton(e)
 * O QUE FAZ: Botão PULAR do jogo: sai da cena atual. Se era a parte "a", vai direto para a parte "h" da mesma cena; se era a parte "h" ou uma história, volta ao "No scene playing".
 */
function onSkipButton(e) {
	e.stopPropagation();
	let ctx = currentCtx;
	if (!ctx) {
		return;
	}
	stopRun(true);
	if (ctx.type == "a") {
		loadStoryById(ctx.scene, "h", { chain: true });
	} else {
		finishToIdle();
	}
}

