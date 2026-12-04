/* ============================================================================
 *  stage.js  -  O PALCO: LIMPAR, FADES, TELA BRANCA/PRETA E FUNDO BALANÇANDO
 * ----------------------------------------------------------------------------
 *  O QUE É: Funções que mexem na tela inteira (e não em um personagem): deixá-la vazia, fazer uma coisa aparecer/sumir aos poucos, as telas brancas/pretas e o balanço do fundo.
 *  O QUE VOCÊ PODE MUDAR AQUI: A força do balanço do fundo: a variável "a" em shakeBG() (15 = 15 pixels). Os tempos ficam em settings.js.
 *  TRABALHA JUNTO COM: characters.js (usa fade), commands.js, effects.js (dispara shakeBG).
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Palco
//////////////////////////////////////////////////////////////////////
/*
 * clearStage()
 * O QUE FAZ: Deixa o palco VAZIO: para a animação, esconde fundo e canvas, remove personagens e telas branca/preta, tira a faixa TAP, o loading e o pop-up, mostra a janela de texto, para as vozes e apaga o texto e o nome.
 * QUANDO RODA: No começo de cada cena (comando peroperostart), ao apertar Stop e ao terminar.
 */
function clearStage() {
	stopMovie();
	byId('animCanvas').style.visibility = "hidden";
	byId('pnovel-bgimg').style.visibility = "hidden";
	byId('pnovel-fg').innerHTML = "";
	byId('pnovel-system').innerHTML = "";
	let bg = byId('pnovel-bg');
	bg.style.transition = "none";
	bg.style.left = "0px";
	bg.style.top = "0px";
	let stage = byId('pnovel-stage');
	stage.className = stage.className.replace(/\banime-[a-z-]+/g, "").trim();
	showTap(false);
	showLoading(false);
	byId('pnovel-audio-checkF').style.display = "none";
	showWindow();
	removeAllAudio();
	byId('pnovel-speaker').textContent = "";
	resetText();
}

/*
 * fade(ctx, el, from, to, ms)
 * O QUE FAZ: Muda a transparência (opacity) de um elemento aos poucos e ESPERA terminar. É o "aparecer/sumir suavemente".
 * PARÂMETROS: el = o elemento. from / to = de 0 (invisível) a 1 (visível). ms = duração.
 */
async function fade(ctx, el, from, to, ms) {
	el.style.transition = "none";
	el.style.opacity = from;
	void el.offsetWidth;	// Aplica o valor inicial antes de começar a transição
	el.style.transition = "opacity " + ms + "ms linear";
	el.style.opacity = to;
	await delay(ctx, ms);
	el.style.transition = "none";
}

/*
 * flashOn(ctx, color, ms)
 * O QUE FAZ: Cobre a tela com uma camada branca ("white") ou preta ("black") que aparece aos poucos. A camada FICA até flashOff() ser chamada.
 * PARÂMETROS: color = "white" ou "black". ms = duração do fade (se vazio usa FLASH_DEFAULT).
 */
async function flashOn(ctx, color, ms) {
	ms = ms ? ms : GAME.FLASH_DEFAULT;
	if (ctx.flash[color] && ctx.flash[color].parentElement) {
		ctx.flash[color].parentElement.removeChild(ctx.flash[color]);
	}
	let el = document.createElement('div');
	el.className = "flashOut";
	el.style.backgroundColor = color;
	el.style.opacity = 0;
	byId('pnovel-system').appendChild(el);
	ctx.flash[color] = el;
	await fade(ctx, el, 0, 1, ms);
}

/*
 * flashOff(ctx, color, ms)
 * O QUE FAZ: Faz a camada branca/preta sumir aos poucos e a remove. Se não havia camada, não faz nada (igual ao jogo).
 */
async function flashOff(ctx, color, ms) {
	ms = ms ? ms : GAME.FLASH_DEFAULT;
	let el = ctx.flash[color];
	if (!el) {
		return;	// Não há nada para fazer sumir (igual ao jogo)
	}
	await fade(ctx, el, 1, 0, ms);
	if (el.parentElement) {
		el.parentElement.removeChild(el);
	}
	ctx.flash[color] = undefined;
}

/*
 * shakeBG(ctx)
 * O QUE FAZ: Balança o FUNDO: ele se move 11 vezes, 0,1 s cada (±15 pixels), e volta ao lugar. Dura cerca de 1,1 segundo.
 * QUANDO RODA: Pelo comando shakeBG de uma cena e pelos efeitos automáticos (effects.js).
 * DICA: Marca ctx.shaking para que dois balanços não aconteçam ao mesmo tempo. Só o fundo balança: os personagens ficam parados.
 */
async function shakeBG(ctx) {
	// Mesmos movimentos do jogo (pnovel.ui.shakeBG): 100 ms cada
	// Força do balanço em pixels. Aumente para balançar mais.
	let a = 15;
	let steps = [[-a/2, -a], [-a/2, a], [-a, -a], [-a, a], [a/2, -a], [a/2, a], [a, -a], [a, a], [a/2, -a], [a/2, a], [0, 0]];
	let bg = byId('pnovel-bg');
	ctx.shaking = true;
	try {
		bg.style.transition = "left 100ms linear, top 100ms linear";
		for (let i = 0; i < steps.length; i++) {
			bg.style.left = steps[i][0] + "px";
			bg.style.top = steps[i][1] + "px";
			await delay(ctx, 100);
		}
	} finally {
		bg.style.transition = "none";
		ctx.shaking = false;
	}
}

